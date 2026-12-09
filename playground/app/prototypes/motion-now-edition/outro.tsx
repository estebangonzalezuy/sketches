import type { Meta } from "@/lib/motion-now/types";
import { formatNumber } from "@/lib/motion-now/survey";
import { pctsOf } from "@/lib/motion-now/data";
import { KvPixel } from "@/lib/motion-now/ui/kv-pixel";
import { OUTRO_ID } from "./data";

/** The asterisk: everyone not counted yet, and how the numbers were made. */
export function Outro({ meta }: { meta: Meta }) {
  const method: [string, string][] = [
    ["Respondents", formatNumber(meta.respondents)],
    ["Countries", String(meta.countries)],
    ["Fieldwork", meta.fieldwork],
    ["Method", "Anonymous online survey"],
  ];
  return (
    <section id={OUTRO_ID} aria-labelledby="ed-outro" className="mn-pair-cream mn-blueprint grid scroll-mt-24 gap-10 px-4 py-14 sm:px-8 lg:scroll-mt-12 lg:grid-cols-12 lg:px-10 lg:py-20">
      <div className="lg:col-span-7">
        <p className="mn-display-l" aria-hidden>
          *
        </p>
        <h2 id="ed-outro" className="mn-display-l mt-2">
          Not counted yet.
        </h2>
        <a
          href={meta.surveyUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-10 inline-flex min-h-11 items-center bg-(--mn-rbg) px-5 text-lg font-bold text-(--mn-rfg) active:opacity-80 lg:hover:opacity-80"
        >
          Be in the next one
        </a>
        <dl className="mt-12 grid max-w-md grid-cols-2 gap-x-6 gap-y-5">
          {method.map(([k, v]) => (
            <div key={k}>
              <dt className="mn-label">{k}</dt>
              <dd className="mn-body mt-1 font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <KvPixel pcts={pctsOf("q16")} seed={23} kind="flower" className="mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none" />
    </section>
  );
}
