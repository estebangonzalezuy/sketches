import type { ReactNode } from "react";
import { SOURCE, studios } from "./data";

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
          The {studios.length} motion design studios in School of Motion&apos;s free book, to browse by name or by place. Not
          affiliated with School of Motion.
        </p>
        <ul className="border-t border-border">
          <Credit href={SOURCE.url} title={SOURCE.title}>
            {SOURCE.by}. Names, places and websites.
          </Credit>
          <Credit href="https://www.geonames.org" title="GeoNames">
            City coordinates, CC BY 4.0
          </Credit>
        </ul>
        <p>
          Fields the book leaves blank stay blank. Studios move, rename and close, so some entries and links may be out of
          date.
        </p>
      </div>
    </div>
  );
}
