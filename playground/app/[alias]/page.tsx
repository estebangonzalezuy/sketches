import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InitialHashProvider } from "@/lib/initial-hash";
import { SHORT_LINKS, shortLink } from "@/lib/short-links";
import PublicPrototype, { generateMetadata as publicMetadata } from "../p/[slug]/page";

/**
 * Short links (lib/short-links.ts): `/motionnow` shows a public prototype on its own, without
 * the prototype bar of `/p/<slug>`, e.g. inside another site's domain; `/mntakeaways` starts it on its `#takeaways` view. Anything else 404s.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(SHORT_LINKS).map((alias) => ({ alias }));
}

const params = async (alias: string) => ({ slug: shortLink(alias).slug });

export async function generateMetadata({ params: p }: PageProps<"/[alias]">): Promise<Metadata> {
  const { alias } = await p;
  if (!SHORT_LINKS[alias]) return {};
  const meta = await publicMetadata({ params: params(alias) } as PageProps<"/p/[slug]">);
  return { ...meta, alternates: { canonical: `/${alias}` } };
}

export default async function ShortLink({ params: p }: PageProps<"/[alias]">) {
  const { alias } = await p;
  if (!SHORT_LINKS[alias]) notFound();
  return (
    <div className="flex flex-1 flex-col">
      <InitialHashProvider hash={shortLink(alias).hash}>
        <PublicPrototype params={params(alias)} searchParams={Promise.resolve({})} />
      </InitialHashProvider>
    </div>
  );
}
