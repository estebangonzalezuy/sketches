import type { TakeawaysCopy } from "./takeaways-data";

/** "Reach is not the standard": a reading of the moment around the data, as numbered points. */
export function Reading({ r }: { r: TakeawaysCopy["reading"] }) {
  return (
    <section aria-labelledby="mn-reading-title" className="mn-pair-sky mn-blueprint px-4 py-12 sm:px-8 lg:px-10 lg:py-16">
      <p className="mn-label">{r.label}</p>
      <h2 id="mn-reading-title" className="mn-display-l mt-3 text-balance">
        {r.title}
      </h2>
      <p className="mn-headline mt-6 max-w-[40ch] text-balance">{r.intro}</p>
      <ol className="mt-10 grid gap-x-10 lg:grid-cols-2">
        {r.items.map(([title, body], i) => (
          <li key={title} className="grid gap-2 border-t border-current/40 py-5 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-4">
            <span className="mn-label pt-1">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="mn-headline text-balance">{title}</h3>
              <p className="mn-body mt-2 max-w-[52ch]">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
