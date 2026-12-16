import { TAKEAWAYS_HASH, type Tab } from "./use-tab";

const TABS: [Tab, string, string][] = [
  ["report", "Report", "#report"],
  ["takeaways", "Takeaways", TAKEAWAYS_HASH],
];

/** The two tabs at the top of the page: the report and the takeaways for the talk. */
export function ReportTabs({ tab }: { tab: Tab }) {
  return (
    <nav id="report" aria-label="Página" data-capture-hide className="mn-pair-sun flex gap-1 px-2 pt-2 sm:px-5 lg:px-8">
      {TABS.map(([id, label, href]) => (
        <a
          key={id}
          href={href}
          aria-current={tab === id ? "page" : undefined}
          onClick={() => scrollTo(0, 0)}
          className={`mn-label relative inline-flex min-h-11 items-center px-3 transition-opacity ${tab === id ? "" : "opacity-55 active:opacity-100 hover:opacity-100"}`}
        >
          {label}
          <span className={`absolute inset-x-3 bottom-2 h-0.5 bg-current transition-transform duration-300 ${tab === id ? "scale-x-100" : "scale-x-0"}`} />
        </a>
      ))}
    </nav>
  );
}
