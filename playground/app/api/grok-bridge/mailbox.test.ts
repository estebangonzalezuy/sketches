import { describe, expect, it } from "vitest";
import { roleFor } from "./auth";
import { history, nextLastRead, unreadFor, type Message } from "./mailbox";

const env = { CLAUDE_BRIDGE_TOKEN: "grok-token-0123456789", CLAUDE_INBOX_TOKEN: "claude-token-0123456789" };
const req = (q = "", auth?: string) => new Request(`https://x/mcp${q}`, auth ? { headers: { authorization: auth } } : undefined);

describe("roleFor", () => {
  it("tells Grok and Claude apart by token, header or query", () => {
    expect(roleFor(req("", `Bearer ${env.CLAUDE_BRIDGE_TOKEN}`), env)).toBe("grok");
    expect(roleFor(req(`?token=${env.CLAUDE_INBOX_TOKEN}`), env)).toBe("claude");
    expect(roleFor(req("?token=wrong-token-0123456789"), env)).toBe("denied");
    expect(roleFor(req(), env)).toBe("denied");
  });
  it("refuses to run without two distinct long tokens", () => {
    expect(roleFor(req(), {})).toBe("unconfigured");
    expect(roleFor(req(), { ...env, CLAUDE_INBOX_TOKEN: "short" })).toBe("unconfigured");
    expect(roleFor(req(), { ...env, CLAUDE_INBOX_TOKEN: env.CLAUDE_BRIDGE_TOKEN })).toBe("unconfigured");
  });
});

describe("mailbox", () => {
  const m = (id: number, from: Message["from"]): Message => ({ id, from, text: `#${id}`, created_at: "2026-12-22T00:00:00Z" });
  const newestFirst = [m(5, "grok"), m(4, "claude"), m(3, "grok"), m(2, "grok"), m(1, "claude")];

  it("shows each side only the other side's unread messages, oldest first", () => {
    expect(unreadFor(newestFirst, "claude", 2).map((x) => x.id)).toEqual([3, 5]);
    expect(unreadFor(newestFirst, "grok", 0).map((x) => x.id)).toEqual([1, 4]);
    expect(unreadFor(newestFirst, "claude", 5)).toEqual([]);
  });

  it("moves the read marker forward only", () => {
    expect(nextLastRead(2, [m(3, "grok"), m(5, "grok")])).toBe(5);
    expect(nextLastRead(7, [])).toBe(7);
  });

  it("returns the latest history oldest first", () => {
    expect(history(newestFirst, 2).map((x) => x.id)).toEqual([4, 5]);
  });
});
