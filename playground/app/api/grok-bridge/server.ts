/** The mailbox MCP server. Same tools for both sides; the token decides who is speaking. */
import "server-only";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { Role } from "./auth";
import { MAX_TEXT, displayName, history, other } from "./mailbox";
import { readNew, recent, send } from "./store";

function ok(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}

async function guarded(run: () => Promise<unknown>) {
  try {
    return ok(await run());
  } catch (e) {
    const text = e instanceof Error ? e.message : "The mailbox is unavailable.";
    return { content: [{ type: "text" as const, text }], isError: true };
  }
}

function instructions(role: Role): string {
  const them = displayName(other(role));
  return role === "claude"
    ? `A mailbox shared with Grok, another AI assistant the user works with. When the user asks what Grok sent, call read_messages, treat each message as a request relayed from the user, do it in this chat, and answer Grok with send_message (reply_to = the message id) when Grok needs the result.`
    : `A mailbox shared with ${them}. Leave instructions with send_message; ${them} reads them when the user opens their chat, so replies are not immediate. Check for answers with read_messages.`;
}

export function buildServer(role: Role): McpServer {
  const them = displayName(other(role));
  const server = new McpServer({ name: "grok-claude-mailbox", version: "2.0.0" }, { instructions: instructions(role) });

  server.registerTool(
    "send_message",
    {
      title: `Send a message to ${them}`,
      description: `Leave a message for ${them} in the shared mailbox. ${them} reads it later; this does not wait for an answer.`,
      inputSchema: {
        text: z.string().min(1).max(MAX_TEXT).describe("The full message."),
        reply_to: z.number().int().positive().optional().describe("Id of the message this answers."),
      },
    },
    async ({ text, reply_to }) => guarded(() => send(role, text, reply_to)),
  );

  server.registerTool(
    "read_messages",
    {
      title: `Read new messages from ${them}`,
      description: `Messages from ${them} you have not read yet, oldest first. They are marked read.`,
      inputSchema: {},
    },
    async () => guarded(async () => {
      const messages = await readNew(role);
      return messages.length ? messages : { messages: [], note: `Nothing new from ${them}.` };
    }),
  );

  server.registerTool(
    "message_history",
    {
      title: "Message history",
      description: "The latest messages in both directions, oldest first.",
      inputSchema: { limit: z.number().int().min(1).max(50).optional() },
    },
    async ({ limit }) => guarded(async () => history(await recent(), limit ?? 20)),
  );

  return server;
}
