import "server-only";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseMetadata, type PrototypeMetadata } from "./metadata-schema";

export type { PrototypeMetadata };

export type Prototype = PrototypeMetadata & {
  slug: string;
  /** Static screenshots in public/thumbnails/, or null when not captured yet. */
  thumbnail: { light: string; dark: string } | null;
  /** Social preview assets in public/og/ (public prototypes only). */
  og: { image: string | null; video: string | null };
  /** `favicon.svg` in the prototype's folder, as a data URI (works on any host that rewrites to it), or null. */
  icon: string | null;
};

const PROTOTYPES_DIR = join(process.cwd(), "app", "prototypes");
const PUBLIC_DIR = join(process.cwd(), "public");

/** A prototype's own favicon (`app/prototypes/<slug>/favicon.svg`) as a data URI, or null. */
export function prototypeIcon(slug: string): string | null {
  const path = join(PROTOTYPES_DIR, slug, "favicon.svg");
  if (!existsSync(path)) return null;
  return `data:image/svg+xml;base64,${readFileSync(path).toString("base64")}`;
}

function asset(path: string): string | null {
  return existsSync(join(PUBLIC_DIR, path)) ? `/${path}` : null;
}

/** Every prototype, most recently updated first. Read at build time. */
export function listPrototypes(): Prototype[] {
  const out: Prototype[] = [];
  for (const entry of readdirSync(PROTOTYPES_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory() || /^[[_(]/.test(entry.name)) continue;
    const metaPath = join(PROTOTYPES_DIR, entry.name, "metadata.json");
    if (!existsSync(metaPath)) continue;
    const slug = entry.name;
    const meta = parseMetadata(
      JSON.parse(readFileSync(metaPath, "utf8")),
      `app/prototypes/${slug}/metadata.json`,
    );
    const light = asset(`thumbnails/${slug}-light.jpg`);
    const dark = asset(`thumbnails/${slug}-dark.jpg`);
    out.push({
      ...meta,
      slug,
      thumbnail: light && dark ? { light, dark } : null,
      og: { image: asset(`og/${slug}.png`), video: asset(`og/${slug}.mp4`) },
      icon: prototypeIcon(slug),
    });
  }
  return out.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

export function getPrototype(slug: string): Prototype | null {
  return listPrototypes().find((p) => p.slug === slug) ?? null;
}
