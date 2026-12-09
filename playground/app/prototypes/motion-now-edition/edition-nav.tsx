"use client";

import { useState } from "react";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import type { Chapter } from "@/lib/motion-now/types";
import { useActiveSection } from "@/lib/motion-now/ui/use-in-view";
import { OUTRO_ID } from "./data";

type Item = { id: string; number: string; title: string; count: string };

function Links({ items, active, onPick }: { items: Item[]; active: string | null; onPick?: () => void }) {
  return (
    <ol className="grid gap-1">
      {items.map((it) => {
        const on = it.id === active;
        return (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              onClick={onPick}
              aria-current={on ? "true" : undefined}
              className={`grid min-h-11 grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-2 transition-colors ${on ? "text-foreground" : "text-muted-foreground active:text-foreground lg:hover:text-foreground"}`}
            >
              <span className="mn-label">{it.number}</span>
              <span className="text-lg leading-tight font-bold">{it.title}</span>
              <span className="mn-label">{it.count}</span>
            </a>
            <span className={`block h-px origin-left bg-current transition-transform duration-500 ${on ? "scale-x-100" : "scale-x-0"}`} />
          </li>
        );
      })}
    </ol>
  );
}

/**
 * "In this edition": a rail beside the chapters on wide screens; on phones a sticky bar with
 * the current chapter that opens the same list in a drawer.
 */
export function EditionNav({ chapters }: { chapters: Chapter[] }) {
  const items: Item[] = [
    ...chapters.map((c) => ({ id: c.id, number: c.number, title: c.title, count: String(c.questions.length) })),
    { id: OUTRO_ID, number: "*", title: "Not counted yet", count: "" },
  ];
  const active = useActiveSection(items.map((i) => i.id));
  const current = items.find((i) => i.id === active);
  const [open, setOpen] = useState(false);

  return (
    <>
      <nav aria-label="In this edition" className="sticky top-[calc(3rem+env(safe-area-inset-top))] hidden h-[calc(100dvh-3rem)] self-start px-6 pt-10 lg:block">
        <p className="mn-label mb-4">In this edition</p>
        <Links items={items} active={active} />
      </nav>
      <div className="sticky top-[calc(3rem+env(safe-area-inset-top))] z-30 border-b border-border bg-background lg:hidden">
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerTrigger asChild>
            <button type="button" className="flex min-h-11 w-full items-center gap-3 px-4 text-left">
              <span className="mn-label">In this edition</span>
              <span className="min-w-0 flex-1 truncate text-right font-bold">
                {current ? `${current.number} ${current.title}` : "Contents"}
              </span>
            </button>
          </DrawerTrigger>
          <DrawerContent className="mn-root px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <DrawerTitle className="mn-label mt-4 mb-2">In this edition</DrawerTitle>
            <Links items={items} active={active} onPick={() => setOpen(false)} />
          </DrawerContent>
        </Drawer>
      </div>
    </>
  );
}
