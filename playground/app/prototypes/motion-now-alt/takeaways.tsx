import { Comparison } from "./comparison";
import { FindingCard } from "./finding-card";
import { FINDINGS, LIMIT, OWN, PATTERN, REPORTS, STAGE_NOTE, SUMMARY } from "./takeaways-data";

/** The Takeaways tab: a findings report for the talk, in the report's own type and colours. */
export function Takeaways() {
  return (
    <div>
      <header className="mn-pair-sun mn-blueprint px-4 pt-12 pb-10 sm:px-8 lg:px-10 lg:pt-16">
        <p className="mn-label">Motion, Now · para la charla</p>
        <h1 className="mn-display-l mt-4">Takeaways</h1>
        <p className="mn-headline mt-6">
          {SUMMARY.respondents} respuestas, {SUMMARY.cities} ciudades
        </p>
      </header>
      {FINDINGS.map((f, i) => (
        <FindingCard key={f.title} f={f} index={i} />
      ))}
      <div className="mn-pair-sun px-4 py-10 sm:px-8 lg:px-10">
        <p className="mn-headline text-balance">{STAGE_NOTE}</p>
      </div>
      <Comparison />
      <section aria-labelledby="mn-pattern-title" className="mn-pair-red px-4 py-12 sm:px-8 lg:px-10 lg:py-16">
        <h2 id="mn-pattern-title" className="mn-label">
          Patrón con todos los reportes
        </h2>
        <p className="mn-headline mt-5 max-w-[40ch] text-balance">{PATTERN}</p>
        <ul className="mn-body mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {REPORTS.map((r) => (
            <li key={r.name}>
              <a href={r.url} className="inline-flex min-h-11 items-center underline underline-offset-4">
                {r.name}
              </a>
            </li>
          ))}
        </ul>
        <h2 className="mn-label mt-12">Lo propio de Motion, Now</h2>
        <ol className="mt-4 grid gap-x-10 lg:grid-cols-3">
          {OWN.map((o, i) => (
            <li key={o} className="mn-headline flex gap-4 border-t border-current py-5">
              <span className="mn-label pt-1.5">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-balance">{o}</span>
            </li>
          ))}
        </ol>
      </section>
      <section aria-label="El límite" className="mn-pair-sun px-4 py-16 sm:px-8 lg:px-10 lg:py-24">
        <p className="mn-label">El límite, en una línea</p>
        <p className="mn-display-l mt-4">&ldquo;{LIMIT.quote}&rdquo;</p>
        <p className="mn-headline mt-6">{LIMIT.note}</p>
      </section>
    </div>
  );
}
