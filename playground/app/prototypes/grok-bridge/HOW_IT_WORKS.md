# Grok → Claude

## What It Does

A remote MCP server that Grok (or any MCP client) installs to hand tasks to a Claude agent. Each
instruction starts a Claude Managed Agents session: Claude gets its own sandbox (shell, files,
git), can mount a GitHub repository, works on a branch and opens a pull request. Grok checks on
the task, replies to it and approves actions Claude is waiting on.

## Architecture

```
Grok ──MCP (Streamable HTTP, JSON)──▶ /api/grok-bridge/mcp  (Bearer CLAUDE_BRIDGE_TOKEN)
                                          │ buildServer(): 5 tools
                                          ▼
                              claude.ts ── Anthropic SDK ──▶ Claude Managed Agents
                                          │   agent "Grok bridge" + env "grok-bridge" (found or created once)
                                          │   sessions.create(initial_events, budget, github_repository)
                                          │   sessions.events.list / send
                                          ▼
                              summarize.ts: events → { state, messages, pending_approvals }
```

The page at `/prototypes/grok-bridge` only shows the server URL to paste into Grok, the tools and
the server settings.

## Frontend

- `grok-bridge.tsx`: one column. Server URL (built from `window.location.origin` via
  `useSyncExternalStore`, empty during server render) with a copy button, then two lists.
- No state beyond the copy button's "copied" tick. Works at 375px: URL wraps, lists stack.

## API

`GET | POST | DELETE /api/grok-bridge/mcp`, stateless MCP Streamable HTTP with JSON responses.

Auth: `Authorization: Bearer <CLAUDE_BRIDGE_TOKEN>`, or `?token=` for clients without headers.
401 on a wrong token, 503 when `CLAUDE_BRIDGE_TOKEN` (16+ chars) or `ANTHROPIC_API_KEY` is missing,
500 on an unexpected error. Tool failures come back as MCP tool results with `isError: true`.

| Tool | Input | Output |
| --- | --- | --- |
| `send_instruction` | `instruction`, `repo?` ("owner/repo"), `branch?` | `{ task_id, console_url }`, returns at once |
| `get_task` | `task_id` | `{ task_id, console_url, state, detail, messages[≤3], pending_approvals[] }` |
| `reply` | `task_id`, `message` | `{ sent, task_id }` |
| `decide` | `task_id`, `tool_use_id`, `allow`, `note?` | `{ sent, task_id, allow }` |
| `list_tasks` | `limit?` (1–50) | `[{ task_id, title, status, created_at }]` |

`state`: `working` · `done` (end of turn) · `needs_approval` · `stopped` (budget, errors,
refusal) · `ended` (terminated).

Server settings (Vercel env vars): `ANTHROPIC_API_KEY`, `CLAUDE_BRIDGE_TOKEN`, `GITHUB_TOKEN`
(for repo tasks), `CLAUDE_BRIDGE_REPOS` (optional allowlist), `CLAUDE_BRIDGE_BUDGET_USD` (default
5), and optionally `CLAUDE_BRIDGE_AGENT_ID` / `CLAUDE_BRIDGE_ENVIRONMENT_ID` to skip the lookup.

If the playground's password gate is on, `/api/grok-bridge/*` is reachable without a login only
when this prototype is public.

## AI Usage

- **Surface:** Claude Managed Agents (beta). Anthropic hosts the agent loop and the sandbox, so
  the serverless route only starts sessions and reads their events; nothing long-running on Vercel.
- **Model:** `claude-opus-5-6`, the default and most capable Opus, for multi-step coding work.
  Needs 30-day data retention on the account.
- **Agent:** created once (found by name `Grok bridge` on later cold starts). Agent toolset on
  (bash, read, write, edit, glob, grep) with the `auto` permission policy: the server runs safe
  calls, denies risky ones and pauses the rest, which `get_task` surfaces as `needs_approval`.
  Web search and web fetch are off.
- **Environment:** cloud, limited networking, package registries allowed.
- **Session:** `async_tools` on, a spend `budget` per task, the repo mounted as a
  `github_repository` resource (token injected by Anthropic's git proxy, never in the sandbox),
  and the instruction sent as `initial_events`.
- **System prompt:** treat instructions as relayed from Grok's user; never push to the default
  branch; work on `claude/<topic>`, push, open a PR through the GitHub REST API; run the project's
  checks; end with a plain summary and links.
- **User prompt:** the instruction text exactly as Grok sent it; follow-ups via `reply`.

## Key Dependencies

`@modelcontextprotocol/sdk` (McpServer, WebStandardStreamableHTTPServerTransport), `@anthropic-ai/sdk`
(beta agents, environments, sessions), `zod` (tool input schemas).

## Component Tree

```
Page → GrokBridge
         ├─ Section "Server URL" → CopyField
         ├─ Section "Tools" → DefinitionList
         └─ Section "Server settings" → DefinitionList
```

## Error Handling

- Bad repo string or a repo outside the allowlist: tool error, no session created.
- Repo given without `GITHUB_TOKEN`: tool error.
- Any Anthropic API error: tool error with the API's message.
- A failed agent/environment lookup is not cached, so the next call retries it.

## File Structure

```
app/prototypes/grok-bridge/
  page.tsx, metadata.json, HOW_IT_WORKS.md
  grok-bridge.tsx      page body
  copy-field.tsx       URL + copy button
  definition-list.tsx  name / description rows
  data.ts              MCP path, tool and setting descriptions
  use-origin.ts        window origin without hydration mismatch
app/api/grok-bridge/
  mcp/route.ts         MCP endpoint + auth
  server.ts            tool definitions
  claude.ts            Managed Agents calls (server only)
  summarize.ts         events → task status (pure)
  repo.ts, auth.ts, config.ts   pure helpers and settings
  bridge.test.ts       tests for the pure parts
```
