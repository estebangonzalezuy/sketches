export const MCP_PATH = "/api/grok-bridge/mcp";

export const TOOLS = [
  { name: "send_message", does: "Leaves a message for the other side. Optional reply_to." },
  { name: "read_messages", does: "New messages from the other side, then marks them read." },
  { name: "message_history", does: "The latest messages in both directions." },
] as const;

export const ENV_VARS = [
  { name: "CLAUDE_BRIDGE_TOKEN", does: "Grok's secret, 16+ characters." },
  { name: "CLAUDE_INBOX_TOKEN", does: "Claude's secret, 16+ characters, different from Grok's." },
  { name: "KV_REST_API_URL / _TOKEN", does: "Set by connecting Upstash Redis in Vercel → Storage." },
] as const;
