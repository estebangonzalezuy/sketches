/** Takeaways: the shape of the copy, shared across languages. The copy itself is in takeaways-es.ts (as written for the talk) and takeaways-en.ts. */

export type Lang = "en" | "es";
export type Pair = "sun" | "red" | "sky";

export type Finding = { title: string; stat: number; body: string; pair: Pair };

export type TakeawaysCopy = {
  summary: string;
  findings: Finding[];
  versus: string;
  som: { name: string; url: string; who: string; rows: [string, string][] };
  patternLabel: string;
  pattern: string;
  /** One entry per REPORTS item, same order: who it surveyed, and what it found. */
  reports: { who: string; note: string }[];
  ownLabel: string;
  own: string[];
  reading: { label: string; title: string; intro: string; items: [string, string][] };
  limit: { label: string; quote: string; note: string };
};

export const REPORTS = [
  { name: "State of Motion", url: "https://report.mdmunich.de/" },
  { name: "Major Players 2026", url: "https://www.majorplayers.co.uk/the-creative-industries-census" },
  { name: "GoodList 2025", url: "https://attachments.are.na/43842343/cfe27bf1df15ce8b4ff26c4f44424222.pdf?1771839238=" },
  { name: "YunoJuno 2026", url: "https://www.yunojuno.com/freelancer-rates-report" },
];
