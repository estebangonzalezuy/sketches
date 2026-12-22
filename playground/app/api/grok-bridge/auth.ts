/** Bearer-token check for the MCP endpoint. Pure, no I/O. */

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

export type AuthResult = "ok" | "unconfigured" | "denied";

export function checkToken(request: Request, expected: string | undefined): AuthResult {
  if (!expected || expected.length < 16) return "unconfigured";
  const given = requestToken(request);
  return given && safeEqual(given, expected) ? "ok" : "denied";
}
