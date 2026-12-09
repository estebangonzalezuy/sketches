import { FOOTNOTE_ID } from "./chapter-nav";
import { CropMarks, RegistrationMark, SlugLine } from "./print-marks";
import { formatNumber } from "./survey";
import type { Meta } from "./types";

/**
 * The asterisk: a footnote for everyone not counted yet. Ink pair, a big empty square on
 * the grid waiting to be filled, the method as data, and the way in for next time.
 */
export function Footnote({ meta, questions }: { meta: Meta; questions: number }) {
  const rows: [string, string][] = [
    ["Respondents", formatNumber(meta.respondents)],
    ["Countries", formatNumber(meta.countries)],
    ["Questions", String(questions)],
    ["Fieldwork", meta.fieldwork],
    ["Method", "Anonymous online survey"],
    ["Published by", meta.publisher],
  ];
  return (
    <section id={FOOTNOTE_ID} aria-labelledby="mn-footnote-title" className="mn-pair-yellow mn-blueprint relative scroll-mt-28 px-4 pt-10 pb-16 sm:px-8 lg:scroll-mt-12 lg:px-10 lg:pt-14 lg:pb-24">
      <SlugLine items={["MN—*", "Footnote", meta.shortName]} />
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p aria-hidden className="text-[clamp(10rem,34vw,26rem)] leading-[0.62] font-bold">*</p>
          <h2 id="mn-footnote-title" className="mn-display-l mt-6">
            Not counted yet.
          </h2>
          <a
            href={meta.surveyUrl}
            className="mn-headline mt-8 inline-flex min-h-11 items-center gap-3 bg-(--mn-fg) px-5 py-3 text-(--mn-bg) transition-transform active:scale-[0.98]"
          >
            Be counted next time
            <span aria-hidden className="inline-block size-3 bg-current" />
          </a>
        </div>
        <dl className="grid content-end gap-px self-end lg:col-span-5">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 bg-(--mn-bg) py-2.5">
              <dt className="mn-label">{k}</dt>
              <dd className="mn-body text-right font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-16 flex items-center justify-between gap-4">
        <span className="mn-label">{meta.title} — {meta.publisher}</span>
        <RegistrationMark />
      </div>
      <CropMarks inset={10} />
    </section>
  );
}
