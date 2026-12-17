import type { Metadata } from "next";
import { prototypeIcon } from "./prototypes";

/** `export const metadata = prototypeMetadata(meta, "<slug>")` in a prototype's page.tsx; the slug picks up its `favicon.svg`, if any. */
export function prototypeMetadata(meta: { title: string; description: string }, slug?: string): Metadata {
  const icon = slug ? prototypeIcon(slug) : null;
  return { title: meta.title, description: meta.description, ...(icon && { icons: { icon: { url: icon, type: "image/svg+xml", sizes: "any" } } }) };
}
