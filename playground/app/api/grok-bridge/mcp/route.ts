/**
 * MCP endpoint (Streamable HTTP, stateless) at /api/grok-bridge/mcp.
 * Auth: `Authorization: Bearer <CLAUDE_BRIDGE_TOKEN>` or `?token=<CLAUDE_BRIDGE_TOKEN>`.
 */
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { NextResponse } from "next/server";
import { checkToken } from "../auth";
import { buildServer } from "../server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function handle(request: Request): Promise<Response> {
  const auth = checkToken(request, process.env.CLAUDE_BRIDGE_TOKEN);
  if (auth === "unconfigured") {
    return NextResponse.json({ error: "CLAUDE_BRIDGE_TOKEN is not set (16+ characters) on the server." }, { status: 503 });
  }
  if (auth === "denied") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "www-authenticate": "Bearer" } });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY is not set on the server." }, { status: 503 });
  }

  try {
    const server = buildServer();
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    await server.connect(transport);
    return await transport.handleRequest(request);
  } catch (e) {
    console.error("grok-bridge mcp", e);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export { handle as GET, handle as POST, handle as DELETE };
