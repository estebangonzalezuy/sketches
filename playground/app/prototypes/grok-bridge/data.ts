export const MCP_PATH = "/api/grok-bridge/mcp";

export const TOOLS = [
  { name: "send_instruction", does: "Starts a task. Optional repo (owner/repo) and branch. Returns a task_id." },
  { name: "get_task", does: "Status (working, done, needs_approval, stopped, ended) and Claude's latest messages." },
  { name: "reply", does: "Sends a follow-up to the same task." },
  { name: "decide", does: "Allows or denies an action Claude is waiting on." },
  { name: "list_tasks", does: "Recent tasks, newest first." },
] as const;

export const ENV_VARS = [
  { name: "ANTHROPIC_API_KEY", does: "Claude Console API key. Required." },
  { name: "CLAUDE_BRIDGE_TOKEN", does: "Secret Grok sends to use the bridge, 16+ characters. Required." },
  { name: "GITHUB_TOKEN", does: "Fine-grained token with contents + pull requests write, for repo tasks." },
  { name: "CLAUDE_BRIDGE_REPOS", does: "Optional allowlist, e.g. owner/repo,owner/other." },
  { name: "CLAUDE_BRIDGE_BUDGET_USD", does: "Optional spend cap per task. Default 5." },
] as const;
