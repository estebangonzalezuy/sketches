import type { ReactNode } from "react";
import { SOURCE, studios } from "./data";

const added = studios.filter((s) => s.source).length;

function Credit({ href, title, children }: { href: string; title: string; children: ReactNode }) {
  return (
    <li className="border-b border-border py-2">
      <a href={href} target="_blank" rel="noopener noreferrer" className="inline-block py-2 font-bold underline underline-offset-4">
        {title}
      </a>
      <p className="text-base text-muted-foreground">{children}</p>
    </li>
  );
}

export function AboutView() {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-6 text-xl leading-snug">
        <p>
          {studios.length} motion design and animation studios, to browse by name or by place. Not affiliated with School of
          Motion.
        </p>
        <ul className="border-t border-border">
          <Credit href={SOURCE.url} title={SOURCE.title}>
            {SOURCE.by}, free book. Names, places and websites of {studios.length - added} studios.
          </Credit>
          <li className="border-b border-border py-2">
            <p className="py-2 font-bold">Added from the web</p>
            <p className="text-base text-muted-foreground">{added} studios. Each one links to the page that backs it.</p>
          </li>
          <Credit href="https://www.geonames.org" title="GeoNames">
            City coordinates, CC BY 4.0
          </Credit>
        </ul>
        <p>
          Fields the sources leave blank stay blank. Studios move, rename and close, so some entries and links may be out of
          date.
        </p>
      </div>
    </div>
  );
}
