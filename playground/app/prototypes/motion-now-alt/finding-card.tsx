"use client";

import { useRef } from "react";
import { CountUp } from "@/lib/motion-now/ui/count-up";
import { Handles } from "@/lib/motion-now/ui/handles";
import { useInView } from "@/lib/motion-now/ui/use-in-view";
import { pickHighlight } from "./highlight";
import type { Finding } from "./takeaways-data";
import { useTapToggle } from "./use-tap-toggle";

/** One finding: its number, the line to say, the key figure counting up and the detail. */
export function FindingCard({ f, index, total }: { f: Finding; index: number; total: number }) {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, 0.25);
  const tap = useTapToggle();
  return (
    <article ref={ref} {...tap} className={`mn-pair-${f.pair} relative grid gap-6 px-4 py-10 sm:px-8 lg:grid-cols-12 lg:items-end lg:px-10 lg:py-14`}>
      <p className="mn-label lg:col-span-12">
        {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </p>
      <h3 className="mn-display-l text-balance lg:col-span-7">{f.title}</h3>
      <div className="flex flex-col gap-5 lg:col-span-5">
        <span className="mn-number mn-hl relative self-start px-1" onPointerEnter={(e) => pickHighlight(e.currentTarget)}>
          <CountUp value={f.stat} run={active} suffix="%" />
          <Handles />
        </span>
        <p className="mn-body max-w-[44ch]">{f.body}</p>
      </div>
    </article>
  );
}
