/** Settings of the Grok → Claude bridge. Everything secret comes from env vars. */

export const AGENT_NAME = "Grok bridge";
export const ENVIRONMENT_NAME = "grok-bridge";
export const MODEL = "claude-opus-5-6";

export const SYSTEM_PROMPT = `You are Claude, working on tasks that another AI assistant (Grok) relays from its user.
Treat each instruction as a request from that user. Work in the sandbox until the task is done.

When a GitHub repository is mounted under /workspace:
- Never push to the default branch. Create a branch named claude/<short-topic>, commit there and push.
- When the change is ready, open a pull request with the GitHub REST API (curl https://api.github.com/repos/<owner>/<repo>/pulls); git and GitHub API calls for that repository are already authenticated.
- Run the project's own checks before you push, when it has any.

Finish every task with a short summary: what you did, links (branch, pull request) and anything left open.
Keep it plain: the summary is read back through another assistant.`;

/** Per-session spend ceiling in US dollars (CLAUDE_BRIDGE_BUDGET_USD, default 5). */
export function budgetCents(env: Record<string, string | undefined> = process.env): string {
  const usd = Number(env.CLAUDE_BRIDGE_BUDGET_USD ?? "5");
  const cents = Number.isFinite(usd) && usd > 0 ? Math.round(usd * 100) : 500;
  return String(cents);
}

/** "owner/repo" entries the bridge may mount (CLAUDE_BRIDGE_REPOS, comma separated). Empty = any repo the token reaches. */
export function allowedRepos(env: Record<string, string | undefined> = process.env): string[] {
  return (env.CLAUDE_BRIDGE_REPOS ?? "")
    .split(",")
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
}
