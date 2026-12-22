# Grok → Claude

## What It Does

A shared mailbox exposed as a remote MCP server. Grok leaves instructions in it; in a Claude chat
(claude.ai or the app, through a custom connector) the user asks Claude to check Grok's messages,
Claude does the work in that chat, on the user's plan, and can answer back through the same mailbox.
Nothing is pushed into the chat: Claude reads the mailbox only when asked.

## Architecture

```
Grok ──MCP (Bearer CLAUDE_BRIDGE_TOKEN)──┐
                                          ▼
                         /api/grok-bridge/mcp ── roleFor(token) → "grok" | "claude"
                                          │ buildServer(role): send_message, read_messages, message_history
                                          ▼
                         store.ts ── Upstash Redis
                             grok-bridge:messages        list, newest first, last 200
                             grok-bridge:seq             message ids
                             grok-bridge:last-read:<role>
                                          ▲
Claude chat ──custom connector (?token=CLAUDE_INBOX_TOKEN)┘
```

The page at `/prototypes/grok-bridge` shows the two URLs to paste and the server settings.

## Frontend

- `grok-bridge.tsx`: one column. Grok URL and Claude URL (built from `window.location.origin` via
  `useSyncExternalStore`, empty during server render) with copy buttons, then two lists.
- No other state. Works at 375px: URLs wrap, lists stack.

## API

`GET | POST | DELETE /api/grok-bridge/mcp`, stateless MCP Streamable HTTP with JSON responses.

Auth: the token, from `Authorization: Bearer` or `?token=` (the claude.ai connector can't set
headers), picks the role. `CLAUDE_BRIDGE_TOKEN` is Grok, `CLAUDE_INBOX_TOKEN` is Claude; both
16+ characters and different. 401 on an unknown token, 503 when a token or the Redis connection is
missing, 500 on an unexpected error. Store failures come back as tool results with `isError: true`.

| Tool | Input | Output |
| --- | --- | --- |
| `send_message` | `text` (≤ 20 000 chars), `reply_to?` | the stored `{ id, from, text, created_at, reply_to? }` |
| `read_messages` | – | unread messages from the other side, oldest first; marks them read |
| `message_history` | `limit?` (1–50, default 20) | latest messages both ways, oldest first |

The server's MCP `instructions` differ by role: Claude is told to treat Grok's messages as requests
relayed from the user and to answer with `reply_to`; Grok is told replies are not immediate.

If the playground's password gate is on, `/api/grok-bridge/*` is reachable without a login only
when this prototype is public.

## AI Usage

No model is called by this server. Grok and Claude are the clients; Claude's work happens in the
user's own Claude chat.

## Key Dependencies

`@modelcontextprotocol/sdk` (McpServer, WebStandardStreamableHTTPServerTransport), `@upstash/redis`
(`Redis.fromEnv()`, reads `UPSTASH_REDIS_REST_*` or Vercel's `KV_REST_API_*`), `zod`.

## Component Tree

```
Page → GrokBridge
         ├─ Section "Grok" → CopyField
         ├─ Section "Claude" → CopyField
         ├─ Section "Tools" → DefinitionList
         └─ Section "Server settings" → DefinitionList
```

## Error Handling

- Missing or equal tokens, or no Redis: 503 with what to set.
- Redis errors: tool error with the message; nothing is marked read unless the read succeeded.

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
  server.ts            tool definitions per role
  store.ts             Upstash Redis reads and writes (server only)
  mailbox.ts           unread / history rules (pure)
  auth.ts              token → role (pure)
  mailbox.test.ts      tests for the pure parts
```
