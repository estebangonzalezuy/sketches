import type { Lang } from "./takeaways-data";
import { VIEW_HASH, type Tab } from "./use-tab";

const LINK = "mn-label relative inline-flex min-h-11 items-center px-3 transition-opacity";
const OFF = "opacity-55 active:opacity-100 hover:opacity-100";

function Underline({ on }: { on: boolean }) {
  return <span className={`absolute inset-x-3 bottom-2 h-0.5 bg-current transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`} />;
}

/** The two tabs at the top of the page (report, takeaways) and, on the takeaways, EN / ES. */
export function ReportTabs({ tab, lang }: { tab: Tab; lang: Lang }) {
  const tabs: [Tab, string, string][] = [
    ["report", "Report", VIEW_HASH.report],
    ["takeaways", "Takeaways", VIEW_HASH[`takeaways-${lang}`]],
  ];
  const langs: [Lang, string][] = [["en", "EN"], ["es", "ES"]];
  return (
    <nav id="report" aria-label="Page" data-capture-hide className="mn-pair-sun flex items-center gap-1 px-2 pt-2 sm:px-5 lg:px-8">
      {tabs.map(([id, label, href]) => (
        <a key={id} href={href} aria-current={tab === id ? "page" : undefined} onClick={() => scrollTo(0, 0)} className={`${LINK} ${tab === id ? "" : OFF}`}>
          {label}
          <Underline on={tab === id} />
        </a>
      ))}
      {tab === "takeaways" && (
        <div role="group" aria-label="Language" className="ml-auto flex">
          {langs.map(([id, label]) => (
            <a key={id} href={VIEW_HASH[`takeaways-${id}`]} hrefLang={id} aria-current={lang === id ? "true" : undefined} className={`${LINK} ${lang === id ? "" : OFF}`}>
              {label}
              <Underline on={lang === id} />
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
