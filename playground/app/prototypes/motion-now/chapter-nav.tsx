"use client";

import type { Chapter } from "./types";
import { useActiveSection } from "./use-in-view";

export const FOOTNOTE_ID = "footnote";

/**
 * Sticky index. Phones: a bar of numbered squares under the prototype bar. Wide screens:
 * a rail on the left. The current chapter's square is filled.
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
                className={`grid size-11 place-items-center font-bold transition-colors lg:flex lg:size-auto lg:min-h-11 lg:items-center lg:gap-3 lg:px-0 ${
                  on ? "bg-foreground text-background lg:bg-transparent lg:text-foreground" : "text-muted-foreground active:text-foreground lg:hover:text-foreground"
                }`}
              >
                <span className={`hidden shrink-0 bg-current transition-all lg:block ${on ? "size-3.5" : "size-2"}`} />
                <span className="mn-label">{it.number}</span>
                <span className="hidden text-lg lg:inline">{it.title}</span>
              </a>
            </li>
          );
        })}
        <li className="mn-label min-w-0 flex-1 truncate px-3 text-right lg:hidden">{current?.title ?? ""}</li>
      </ol>
    </nav>
  );
}
