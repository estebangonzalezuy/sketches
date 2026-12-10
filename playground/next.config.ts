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
  // `/motionnow` → `/p/motion-now` (lib/short-links.ts)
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
