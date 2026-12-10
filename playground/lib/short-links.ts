/**
 * Short paths for public prototypes, served at the root of any host the playground answers
 * on: `/<alias>` (app/[alias]/page.tsx) shows `/p/<slug>` without the prototype bar. Only
 * public prototypes belong here; the proxy lets these paths through without login.
 */
export const SHORT_LINKS: Record<string, string> = {
  motionnow: "motion-now-alt",
};
