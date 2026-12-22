/** The MCP server Grok talks to: five tools over the Claude bridge. */
import "server-only";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { decide, getTask, listTasks, reply, startTask } from "./claude";
import { allowedRepos } from "./config";
import { parseRepo, repoAllowed } from "./repo";

function ok(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}

function fail(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true };
}

async function guarded(run: () => Promise<unknown>) {
  try {
    return ok(await run());
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Something went wrong talking to Claude.");
  }
}

const taskId = z.string().regex(/^sesn_[A-Za-z0-9]+$/).describe("The task_id returned by send_instruction.");

export function buildServer(): McpServer {
  const server = new McpServer({ name: "claude-bridge", version: "1.0.0" });

  server.registerTool(
    "send_instruction",
    {
      title: "Send an instruction to Claude",
      description:
        "Start a new task for Claude, an AI agent with its own sandbox (shell, files, git). Optionally mount a GitHub repository; Claude then works on a branch and opens a pull request. Returns at once with a task_id: the work runs in the background, so check it with get_task.",
      inputSchema: {
        instruction: z.string().min(1).max(20000).describe("What Claude should do, written as a complete request."),
        repo: z.string().optional().describe('GitHub repository to work in, as "owner/repo".'),
        branch: z.string().optional().describe("Branch to start from. Defaults to the repository's default branch."),
      },
    },
    async ({ instruction, repo, branch }) => {
      let ref = null;
      if (repo) {
        ref = parseRepo(repo);
        if (!ref) return fail(`"${repo}" is not a GitHub repository. Use "owner/repo".`);
        if (!repoAllowed(ref, allowedRepos())) return fail(`${repo} is not in this bridge's allowed repositories.`);
      }
      return guarded(() => startTask(instruction, ref, branch));
    },
  );

  server.registerTool(
    "get_task",
    {
      title: "Check a Claude task",
      description:
        "Status of a task: working, done, needs_approval (call decide), stopped or ended, plus Claude's latest messages. Tasks take minutes; check again later rather than in a tight loop.",
      inputSchema: { task_id: taskId },
    },
    async ({ task_id }) => guarded(() => getTask(task_id)),
  );

  server.registerTool(
    "reply",
    {
      title: "Reply to Claude",
      description: "Send a follow-up instruction or answer to a running or finished task. Claude continues in the same sandbox.",
      inputSchema: { task_id: taskId, message: z.string().min(1).max(20000) },
    },
    async ({ task_id, message }) => guarded(async () => (await reply(task_id, message), { sent: true, task_id })),
  );

  server.registerTool(
    "decide",
    {
      title: "Approve or deny a Claude action",
      description:
        "Answer a pending approval listed by get_task. Ask your user before allowing anything destructive or irreversible.",
      inputSchema: {
        task_id: taskId,
        tool_use_id: z.string().regex(/^sevt_[A-Za-z0-9]+$/).describe("tool_use_id from pending_approvals."),
        allow: z.boolean(),
        note: z.string().max(2000).optional().describe("When denying: why, so Claude can try another way."),
      },
    },
    async ({ task_id, tool_use_id, allow, note }) =>
      guarded(async () => (await decide(task_id, tool_use_id, allow, note), { sent: true, task_id, allow })),
  );

  server.registerTool(
    "list_tasks",
    {
      title: "List recent Claude tasks",
      description: "The most recent tasks sent through this bridge, newest first.",
      inputSchema: { limit: z.number().int().min(1).max(50).optional() },
    },
    async ({ limit }) => guarded(() => listTasks(limit ?? 10)),
  );

  return server;
}
