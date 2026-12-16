import type { TakeawaysCopy } from "./takeaways-data";

/** Motion, Now against State of Motion '26: one row per topic. */
export function Comparison({ label, som: SOM }: { label: string; som: TakeawaysCopy["som"] }) {
  return (
    <section aria-labelledby="mn-vs-title" className="mn-pair-sky mn-blueprint px-4 py-12 sm:px-8 lg:px-10 lg:py-16">
      <p className="mn-label">{label}</p>
      <h2 id="mn-vs-title" className="mn-display-l mt-3">
        <a href={SOM.url} className="underline decoration-2 underline-offset-[0.12em]">
          {SOM.name}
        </a>
      </h2>
      <p className="mn-body mt-4">{SOM.who}</p>
      <dl className="mt-10 grid gap-x-10 lg:grid-cols-2">
        {SOM.rows.map(([k, v]) => (
          <div key={k} className="grid gap-2 border-t border-current/40 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
            <dt className="mn-label">{k}</dt>
            <dd className="mn-body">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
