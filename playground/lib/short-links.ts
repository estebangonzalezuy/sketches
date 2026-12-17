/**
 * Short paths for public prototypes, served at the root of any host the playground answers
 * on: `/<alias>` (app/[alias]/page.tsx) shows `/p/<slug>` without the prototype bar. Only
 * public prototypes belong here; the proxy lets these paths through without login.
 * `slug#hash` opens the prototype on that hash view (lib/initial-hash.tsx).
 */
export const SHORT_LINKS: Record<string, string> = {
  motionnow: "motion-now-alt",
  mntakeaways: "motion-now-alt#takeaways",
};

/** The slug and starting hash ("" for none) of a short link. */
export function shortLink(alias: string): { slug: string; hash: string } {
  const [slug = "", hash = ""] = (SHORT_LINKS[alias] ?? "").split("#");
  return { slug, hash: hash ? `#${hash}` : "" };
}
