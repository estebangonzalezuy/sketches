"use client";

import type { Chapter } from "@/lib/motion-now/types";
import { useActiveSection } from "@/lib/motion-now/ui/use-in-view";

export const FOOTNOTE_ID = "footnote";

/**
 * Sticky index. Phones: a bar of chapter numbers under the prototype bar, the current one
 * underlined. Wide screens: a rail on the left, the current chapter's rule drawn longer.
 */
export function ChapterNav({ chapters }: { chapters: Chapter[] }) {
  const items = [...chapters.map((c) => ({ id: c.id, number: c.number, title: c.title })), { id: FOOTNOTE_ID, number: "*", title: "Not counted yet" }];
  const active = useActiveSection(items.map((i) => i.id));
  const current = items.find((i) => i.id === active);

  return (
    <nav
      aria-label="Chapters"
      className="sticky top-[calc(3rem+env(safe-area-inset-top))] z-30 bg-background lg:h-[calc(100dvh-3rem)] lg:self-start"
    >
      <ol className="flex items-center lg:flex-col lg:items-stretch lg:gap-1 lg:px-6 lg:pt-10">
        {items.map((it) => {
          const on = it.id === active;
          return (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                aria-current={on ? "true" : undefined}
                aria-label={`${it.number} ${it.title}`}
                className={`relative grid size-11 place-items-center font-bold transition-colors lg:flex lg:size-auto lg:min-h-11 lg:items-center lg:gap-3 ${
                  on ? "text-foreground" : "text-muted-foreground active:text-foreground lg:hover:text-foreground"
                }`}
              >
                <span className={`hidden h-px shrink-0 bg-current transition-all duration-500 lg:block ${on ? "w-8" : "w-3"}`} />
                <span className="mn-label">{it.number}</span>
                <span className="hidden text-lg lg:inline">{it.title}</span>
                <span className={`absolute inset-x-2 bottom-1 h-0.5 bg-current transition-transform duration-500 lg:hidden ${on ? "scale-x-100" : "scale-x-0"}`} />
              </a>
            </li>
          );
        })}
        <li className="mn-label min-w-0 flex-1 truncate px-3 text-right lg:hidden">{current?.title ?? ""}</li>
      </ol>
    </nav>
  );
}
