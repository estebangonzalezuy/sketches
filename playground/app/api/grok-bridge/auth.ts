/** Who is calling the mailbox, from the token. Pure, no I/O. */

export type Role = "grok" | "claude";

/** The token from `Authorization: Bearer <t>` or, for clients that can't set headers, `?token=<t>`. */
export function requestToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  const bearer = header?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  if (bearer) return bearer;
  return new URL(request.url).searchParams.get("token");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const usable = (t: string | undefined): t is string => typeof t === "string" && t.length >= 16;

/**
 * Grok uses CLAUDE_BRIDGE_TOKEN, Claude (the claude.ai connector) uses CLAUDE_INBOX_TOKEN.
 * "unconfigured" when either token is missing or shorter than 16 characters.
 */
export function roleFor(request: Request, env: Record<string, string | undefined> = process.env): Role | "unconfigured" | "denied" {
  const grok = env.CLAUDE_BRIDGE_TOKEN;
  const claude = env.CLAUDE_INBOX_TOKEN;
  if (!usable(grok) || !usable(claude) || grok === claude) return "unconfigured";
  const given = requestToken(request);
  if (!given) return "denied";
  if (safeEqual(given, grok)) return "grok";
  if (safeEqual(given, claude)) return "claude";
  return "denied";
}
