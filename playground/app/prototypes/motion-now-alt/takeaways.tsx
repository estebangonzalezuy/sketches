import { Comparison } from "./comparison";
import { FindingCard } from "./finding-card";
import { Reading } from "./reading";
import { REPORTS, type Lang } from "./takeaways-data";
import { EN } from "./takeaways-en";
import { ES } from "./takeaways-es";

const COPY = { en: EN, es: ES };

/** The Takeaways tab: a findings report, in the report's own type and colours, in English or Spanish. */
export function Takeaways({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  return (
    <div lang={lang} className="mn-takeaways">
      <header className="mn-pair-sun mn-blueprint px-4 pt-12 pb-10 sm:px-8 lg:px-10 lg:pt-16">
        <h1 className="mn-display-l">Takeaways</h1>
        <p className="mn-headline mt-6">{t.summary}</p>
      </header>
      {t.findings.map((f, i) => (
        <FindingCard key={f.title} f={f} index={i} total={t.findings.length} />
      ))}
      <Comparison label={t.versus} som={t.som} />
      <section aria-labelledby="mn-pattern-title" className="mn-pair-red px-4 py-12 sm:px-8 lg:px-10 lg:py-16">
        <h2 id="mn-pattern-title" className="mn-label">
          {t.patternLabel}
        </h2>
        <p className="mn-headline mt-5 max-w-[40ch] text-balance">{t.pattern}</p>
        <ul className="mt-8 grid gap-x-10 lg:grid-cols-2">
          {REPORTS.map((r, i) => (
            <li key={r.name} className="border-t border-current pt-2 pb-6">
              <a href={r.url} className="mn-label inline-flex min-h-11 items-center underline underline-offset-4">
                {r.name}
              </a>
              <p className="mn-body font-bold">{t.reports[i].who}</p>
              <p className="mn-body mt-2 max-w-[60ch]">{t.reports[i].note}</p>
            </li>
          ))}
        </ul>
        <h2 className="mn-label mt-12">{t.ownLabel}</h2>
        <ol className="mt-4 grid gap-x-10 lg:grid-cols-3">
          {t.own.map((o, i) => (
            <li key={o} className="mn-headline flex gap-4 border-t border-current py-5">
              <span className="mn-label pt-1.5">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-balance">{o}</span>
            </li>
          ))}
        </ol>
      </section>
      <Reading r={t.reading} />
      <section aria-label={t.limit.label} className="mn-pair-sun px-4 py-16 sm:px-8 lg:px-10 lg:py-24">
        <p className="mn-label">{t.limit.label}</p>
        <p className="mn-display-l mt-4">&ldquo;{t.limit.quote}&rdquo;</p>
        <p className="mn-headline mt-6">{t.limit.note}</p>
      </section>
    </div>
  );
}
