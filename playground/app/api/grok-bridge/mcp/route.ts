/**
 * Mailbox MCP endpoint (Streamable HTTP, stateless) at /api/grok-bridge/mcp.
 * Grok: `Authorization: Bearer <CLAUDE_BRIDGE_TOKEN>`. Claude connector: `?token=<CLAUDE_INBOX_TOKEN>`.
 */
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { NextResponse } from "next/server";
import { roleFor } from "../auth";
import { buildServer } from "../server";
import { storeConfigured } from "../store";

export const dynamic = "force-dynamic";

async function handle(request: Request): Promise<Response> {
  const role = roleFor(request);
  if (role === "unconfigured") {
    return NextResponse.json(
      { error: "Set CLAUDE_BRIDGE_TOKEN and CLAUDE_INBOX_TOKEN (16+ characters, different) on the server." },
      { status: 503 },
    );
  }
  if (role === "denied") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "www-authenticate": "Bearer" } });
  }
  if (!storeConfigured()) {
    return NextResponse.json({ error: "No Upstash Redis connected (UPSTASH_REDIS_REST_* or KV_REST_API_*)." }, { status: 503 });
  }

  try {
    const server = buildServer(role);
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    await server.connect(transport);
    return await transport.handleRequest(request);
  } catch (e) {
    console.error("grok-bridge mcp", e);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export { handle as GET, handle as POST, handle as DELETE };
