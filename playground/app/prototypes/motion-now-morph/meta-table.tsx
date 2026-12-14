import { CountUp } from "@/lib/motion-now/ui/count-up";
import { formatNumber } from "@/lib/motion-now/survey";
import type { Meta } from "@/lib/motion-now/types";

/**
 * How the survey was made, as label/value rows: under the cover (large, numbers count up
 * when `run` turns on) and in the footnote (compact, still).
 */
export function MetaTable({ meta, questions, run, large = false }: { meta: Meta; questions: number; run?: boolean; large?: boolean }) {
  const num = (n: number) => (run === undefined ? formatNumber(n) : <CountUp value={n} run={run} />);
  const rows: [string, React.ReactNode][] = [
    ["Respondents", num(meta.respondents)],
    ["Cities", num(meta.cities)],
    ["Questions", num(questions)],
    ["Fieldwork", meta.fieldwork],
    ["Method", "Anonymous online survey"],
    ["Published by", meta.publisher],
  ];
  return (
    <dl className={`grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3 ${large ? "gap-y-2" : ""}`}>
      {rows.map(([k, v]) => (
        <div key={k} className={`flex items-baseline justify-between gap-4 border-b border-current/30 ${large ? "py-4" : "py-2.5"}`}>
          <dt className="mn-label">{k}</dt>
          <dd className={`mn-body text-right ${large ? "text-[clamp(1.375rem,2.4vw,2rem)] leading-[1.15]" : "font-bold"}`}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
