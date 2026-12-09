"use client";

import { X } from "lucide-react";
import { useRef } from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatNumber, lead, shares } from "@/lib/motion-now/survey";
import type { Question } from "@/lib/motion-now/types";
import { tonesFor } from "@/lib/motion-now/units";
import { tone } from "@/lib/motion-now/ui/tone";
import { useInView } from "@/lib/motion-now/ui/use-in-view";
import { FindingChart } from "./finding-chart";

const PREVIEW = 20;

/**
 * One finding: the question, its leading answer, and a strip of twenty dots coloured by
 * the answers. "All answers" opens the full chart in a dialog.
 */
export function FindingCard({ q, index, total, wide = false }: { q: Question; index: number; total: number; wide?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, 0.3);
  const list = shares(q);
  const top = lead(list);
  const tones = tonesFor(list, PREVIEW);
  const label = `${q.id.toUpperCase()} / ${total}`;

  return (
    <article ref={ref} className={`mn-sheet mn-blueprint flex flex-col p-5 sm:p-6 ${wide ? "md:col-span-2" : ""}`}>
      <p className="mn-label flex justify-between">
        <span>{label}</span>
        <span>n = {formatNumber(q.n)}</span>
      </p>
      <h3 className="mn-headline mt-5 max-w-[24ch]">{q.text}</h3>
      <p className="mt-6 flex items-baseline gap-3">
        <span className="mn-number">{top.pct}%</span>
        <span className="mn-body">{top.label}</span>
      </p>
      <div aria-hidden className="mt-6 grid grid-cols-10 gap-1.5 sm:grid-cols-20">
        {tones.map((t, i) => (
          <span
            key={i}
            className="mn-dot aspect-square"
            style={{ backgroundColor: tone(t), transform: active ? "scale(1)" : "scale(0)", transitionDelay: `${i * 25}ms` }}
          />
        ))}
      </div>
      <Dialog>
        <DialogTrigger asChild>
          <button type="button" className="mn-body mt-6 min-h-11 self-start border-b border-current font-bold active:opacity-60 lg:hover:opacity-60">
            All answers
          </button>
        </DialogTrigger>
        <DialogContent showCloseButton={false} className="mn-root mn-sheet max-h-[85dvh] gap-5 overflow-y-auto rounded-none p-5 ring-0 sm:max-w-xl sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <DialogDescription className="mn-label text-(--mn-fg)">{label}</DialogDescription>
            <DialogClose asChild>
              <button type="button" aria-label="Close" className="-mt-3 -mr-3 grid size-11 shrink-0 place-items-center">
                <X className="size-5" />
              </button>
            </DialogClose>
          </div>
          <DialogTitle className="mn-headline">{q.text}</DialogTitle>
          <FindingChart q={q} seed={index + 1} />
        </DialogContent>
      </Dialog>
    </article>
  );
}
