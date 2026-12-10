import type { NextConfig } from "next";
import { SHORT_LINKS } from "./lib/short-links";

// The repo root has its own lockfile (the Vite sketches site); pin this app's root.
const root = __dirname;

const nextConfig: NextConfig = {
  // Cache Components is off on purpose: prototypes are mostly client-side and agents
  // should not have to think about Suspense boundaries for Date.now() or Math.random().
  // Pages here are statically prerendered with the classic model.
  cacheComponents: false,
  outputFileTracingRoot: root,
  // A zone of its own: JS, CSS and fonts load from /playground-static/_next/…, so another
  // site can serve a playground page under its own domain (themotionsocial.club/motionnow
  // rewrites /motionnow and /playground-static/* here) without clashing with its own /_next.
  assetPrefix: "/playground-static",
  // `/motionnow` → `/p/motion-now-alt` (lib/short-links.ts)
  async rewrites() {
    return Object.entries(SHORT_LINKS).map(([alias, slug]) => ({ source: `/${alias}`, destination: `/p/${slug}` }));
  },
  turbopack: {
    root,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
