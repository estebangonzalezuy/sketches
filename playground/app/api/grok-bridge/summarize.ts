/** Turn a session's event history into the short status Grok reads back. Pure, no I/O. */
import type { BetaManagedAgentsSessionEvent as SessionEvent } from "@anthropic-ai/sdk/resources/beta/sessions/events";

export type PendingApproval = { tool_use_id: string; tool: string; input: string };

export type TaskSummary = {
  state: "working" | "done" | "needs_approval" | "stopped" | "ended";
  detail: string;
  messages: string[];
  pending_approvals: PendingApproval[];
};

const MAX_MESSAGES = 3;
const MAX_INPUT = 400;

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

/** `events` oldest first; `status` is the session's own status field. */
export function summarize(status: string, events: SessionEvent[]): TaskSummary {
  const messages: string[] = [];
  const toolUses = new Map<string, PendingApproval>();
  let lastIdle: Extract<SessionEvent, { type: "session.status_idle" }> | null = null;
  let error: string | null = null;

  for (const event of events) {
    if (event.type === "agent.message") {
      const text = event.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
      if (text) messages.push(text);
    } else if (event.type === "agent.tool_use" || event.type === "agent.mcp_tool_use") {
      toolUses.set(event.id, { tool_use_id: event.id, tool: event.name, input: clip(JSON.stringify(event.input), MAX_INPUT) });
    } else if (event.type === "session.status_idle") {
      lastIdle = event;
    } else if (event.type === "session.status_running") {
      lastIdle = null;
    } else if (event.type === "session.error") {
      error = event.error.message ?? event.error.type;
    }
  }

  const recent = messages.slice(-MAX_MESSAGES);
  const base = { messages: recent, pending_approvals: [] as PendingApproval[] };

  if (status === "terminated") return { ...base, state: "ended", detail: error ? `Session ended: ${error}` : "Session ended." };
  if (status !== "idle" || !lastIdle) return { ...base, state: "working", detail: "Claude is working on it." };

  const reason = lastIdle.stop_reason;
  switch (reason.type) {
    case "requires_action": {
      const pending = reason.event_ids.flatMap((id) => toolUses.get(id) ?? []);
      return { ...base, state: "needs_approval", detail: "Claude is waiting for approval of the calls below. Use decide.", pending_approvals: pending };
    }
    case "end_turn":
      return { ...base, state: "done", detail: "Claude finished this turn. Use reply to send more instructions." };
    case "budget_reached":
      return { ...base, state: "stopped", detail: "The session hit its spend budget and paused." };
    case "retries_exhausted":
      return { ...base, state: "stopped", detail: error ? `Stopped after repeated errors: ${error}` : "Stopped after repeated errors." };
    case "refusal":
      return { ...base, state: "stopped", detail: "Claude declined this request." };
    default:
      return { ...base, state: "stopped", detail: "Claude stopped." };
  }
}
