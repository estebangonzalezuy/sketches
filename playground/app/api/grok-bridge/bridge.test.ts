import { describe, expect, it } from "vitest";
import type { BetaManagedAgentsSessionEvent as SessionEvent } from "@anthropic-ai/sdk/resources/beta/sessions/events";
import { checkToken } from "./auth";
import { allowedRepos, budgetCents } from "./config";
import { parseRepo, repoAllowed } from "./repo";
import { summarize } from "./summarize";

const ev = (e: object) => ({ processed_at: "2026-12-22T00:00:00Z", ...e }) as unknown as SessionEvent;

describe("parseRepo", () => {
  it("accepts the usual spellings", () => {
    for (const s of ["owner/repo", "github.com/owner/repo", "https://github.com/owner/repo.git", "https://github.com/owner/repo/"]) {
      expect(parseRepo(s)).toEqual({ owner: "owner", name: "repo", url: "https://github.com/owner/repo" });
    }
  });
  it("rejects anything else", () => {
    expect(parseRepo("repo")).toBeNull();
    expect(parseRepo("https://gitlab.com/a/b")).toBeNull();
    expect(parseRepo("a/b/c")).toBeNull();
  });
  it("checks the allowlist case-insensitively; empty allows all", () => {
    const ref = parseRepo("Owner/Repo")!;
    expect(repoAllowed(ref, [])).toBe(true);
    expect(repoAllowed(ref, allowedRepos({ CLAUDE_BRIDGE_REPOS: "owner/repo, x/y" }))).toBe(true);
    expect(repoAllowed(ref, ["x/y"])).toBe(false);
  });
});

describe("budgetCents", () => {
  it("defaults to $5 and converts dollars", () => {
    expect(budgetCents({})).toBe("500");
    expect(budgetCents({ CLAUDE_BRIDGE_BUDGET_USD: "2.5" })).toBe("250");
    expect(budgetCents({ CLAUDE_BRIDGE_BUDGET_USD: "nope" })).toBe("500");
  });
});

describe("checkToken", () => {
  const secret = "0123456789abcdef-secret";
  it("reads the bearer header or the query string", () => {
    expect(checkToken(new Request("https://x/mcp", { headers: { authorization: `Bearer ${secret}` } }), secret)).toBe("ok");
    expect(checkToken(new Request(`https://x/mcp?token=${secret}`), secret)).toBe("ok");
    expect(checkToken(new Request("https://x/mcp?token=wrong"), secret)).toBe("denied");
    expect(checkToken(new Request("https://x/mcp"), secret)).toBe("denied");
  });
  it("refuses to run without a long enough token", () => {
    expect(checkToken(new Request("https://x/mcp"), undefined)).toBe("unconfigured");
    expect(checkToken(new Request("https://x/mcp?token=short"), "short")).toBe("unconfigured");
  });
});

describe("summarize", () => {
  const message = (id: string, text: string) => ev({ id, type: "agent.message", content: [{ type: "text", text }] });

  it("is working while the session runs", () => {
    expect(summarize("running", [message("a", "On it")]).state).toBe("working");
  });

  it("is done after end_turn and keeps the last three messages", () => {
    const events = [1, 2, 3, 4].map((n) => message(`m${n}`, `msg ${n}`));
    events.push(ev({ id: "i", type: "session.status_idle", stop_reason: { type: "end_turn" }, stop_details: null }));
    const s = summarize("idle", events);
    expect(s.state).toBe("done");
    expect(s.messages).toEqual(["msg 2", "msg 3", "msg 4"]);
  });

  it("lists the calls waiting for approval", () => {
    const s = summarize("idle", [
      ev({ id: "sevt_1", type: "agent.tool_use", name: "bash", input: { command: "rm -rf build" } }),
      ev({ id: "sevt_2", type: "agent.tool_use", name: "read", input: { path: "a" } }),
      ev({ id: "i", type: "session.status_idle", stop_reason: { type: "requires_action", event_ids: ["sevt_1"] }, stop_details: null }),
    ]);
    expect(s.state).toBe("needs_approval");
    expect(s.pending_approvals).toEqual([{ tool_use_id: "sevt_1", tool: "bash", input: '{"command":"rm -rf build"}' }]);
  });

  it("treats a later running status as working again", () => {
    const s = summarize("idle", [
      ev({ id: "i", type: "session.status_idle", stop_reason: { type: "end_turn" }, stop_details: null }),
      ev({ id: "r", type: "session.status_running" }),
    ]);
    expect(s.state).toBe("working");
  });

  it("reports budget stops and ended sessions", () => {
    const idle = ev({ id: "i", type: "session.status_idle", stop_reason: { type: "budget_reached" }, stop_details: null });
    expect(summarize("idle", [idle]).state).toBe("stopped");
    expect(summarize("terminated", [idle]).state).toBe("ended");
  });
});
