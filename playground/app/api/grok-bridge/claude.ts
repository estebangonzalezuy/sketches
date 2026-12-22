/** Claude Managed Agents calls behind the MCP tools. Server only. */
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { BetaManagedAgentsSessionEvent as SessionEvent } from "@anthropic-ai/sdk/resources/beta/sessions/events";
import { AGENT_NAME, ENVIRONMENT_NAME, MODEL, SYSTEM_PROMPT, budgetCents } from "./config";
import type { RepoRef } from "./repo";
import { summarize, type TaskSummary } from "./summarize";

const client = new Anthropic();

type Setup = { agentId: string; environmentId: string };
let setup: Promise<Setup> | null = null;

/** Agent and environment are created once and reused: by id from env vars, else found by name, else created. */
function ensureSetup(): Promise<Setup> {
  setup ??= (async () => {
    const agentId = process.env.CLAUDE_BRIDGE_AGENT_ID ?? (await findOrCreateAgent());
    const environmentId = process.env.CLAUDE_BRIDGE_ENVIRONMENT_ID ?? (await findOrCreateEnvironment());
    return { agentId, environmentId };
  })().catch((e) => {
    setup = null;
    throw e;
  });
  return setup;
}

async function findOrCreateAgent(): Promise<string> {
  for await (const agent of client.beta.agents.list()) {
    if (agent.name === AGENT_NAME) return agent.id;
  }
  const agent = await client.beta.agents.create({
    name: AGENT_NAME,
    model: MODEL,
    system: SYSTEM_PROMPT,
    tools: [
      {
        type: "agent_toolset_20260401",
        // auto: the server runs safe calls, denies risky ones and pauses the rest for `decide`.
        default_config: { enabled: true, permission_policy: { type: "auto" } },
        configs: [
          { name: "web_fetch", enabled: false },
          { name: "web_search", enabled: false },
        ],
      },
    ],
  });
  return agent.id;
}

async function findOrCreateEnvironment(): Promise<string> {
  for await (const env of client.beta.environments.list()) {
    if (env.name === ENVIRONMENT_NAME) return env.id;
  }
  const env = await client.beta.environments.create({
    name: ENVIRONMENT_NAME,
    config: { type: "cloud", networking: { type: "limited", allow_package_managers: true, allow_mcp_servers: false } },
  });
  return env.id;
}

export function consoleUrl(sessionId: string): string {
  return `https://platform.claude.com/workspaces/default/agents/sessions/${sessionId}`;
}

export async function startTask(instruction: string, repo: RepoRef | null, branch?: string) {
  const { agentId, environmentId } = await ensureSetup();
  const githubToken = process.env.GITHUB_TOKEN;
  if (repo && !githubToken) throw new Error("GITHUB_TOKEN is not set on the server, so no repository can be mounted.");

  const session = await client.beta.sessions.create({
    agent: agentId,
    environment_id: environmentId,
    async_tools: { type: "enabled" },
    title: instruction.slice(0, 80),
    metadata: { source: "grok-bridge" },
    budget: { type: "limit", max_list_cost: { amount: budgetCents(), currency: "USD" } },
    resources:
      repo && githubToken
        ? [{ type: "github_repository", url: repo.url, authorization_token: githubToken, ...(branch && { checkout: { type: "branch", name: branch } }) }]
        : undefined,
    initial_events: [{ type: "user.message", content: [{ type: "text", text: instruction }] }],
  });
  return { task_id: session.id, console_url: consoleUrl(session.id) };
}

async function allEvents(sessionId: string): Promise<SessionEvent[]> {
  const events: SessionEvent[] = [];
  for await (const event of client.beta.sessions.events.list(sessionId, { order: "asc" })) events.push(event);
  return events;
}

export async function getTask(sessionId: string): Promise<TaskSummary & { task_id: string; console_url: string }> {
  const [session, events] = await Promise.all([client.beta.sessions.retrieve(sessionId), allEvents(sessionId)]);
  return { task_id: session.id, console_url: consoleUrl(session.id), ...summarize(session.status, events) };
}

export async function reply(sessionId: string, message: string) {
  await client.beta.sessions.events.send(sessionId, {
    events: [{ type: "user.message", content: [{ type: "text", text: message }] }],
  });
}

export async function decide(sessionId: string, toolUseId: string, allow: boolean, note?: string) {
  await client.beta.sessions.events.send(sessionId, {
    events: [{ type: "user.tool_confirmation", tool_use_id: toolUseId, result: allow ? "allow" : "deny", ...(note && !allow && { deny_message: note }) }],
  });
}

export async function listTasks(limit: number) {
  const { agentId } = await ensureSetup();
  const page = await client.beta.sessions.list({ agent_id: agentId, order: "desc", limit });
  return page.data.map((s) => ({ task_id: s.id, title: s.title, status: s.status, created_at: s.created_at }));
}
