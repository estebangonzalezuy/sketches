import type { Chapter, ChartKind, Meta, Option, PairName, Question, Survey } from "./types";

/** One Tally export row: column title → cell text. */
export type Row = Record<string, string>;

/** Parses CSV text (quoted cells, doubled quotes, newlines inside quotes) into rows keyed by header. */
export function parseCsv(text: string): Row[] {
  const cells: string[][] = [[]];
  let cur = "";
  let quoted = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      cells.at(-1)!.push(cur);
      cur = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      cells.at(-1)!.push(cur);
      cur = "";
      cells.push([]);
    } else cur += ch;
  }
  if (cur || cells.at(-1)!.length) cells.at(-1)!.push(cur);
  const [head, ...body] = cells.filter((r) => r.some((c) => c.trim() !== ""));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

/** How a question is counted from the export. */
export type Spec = {
  text: string;
  chart: ChartKind;
  /** Column title in the export (for multi: the question title, options are "<title> (<option>)"). */
  column: string;
  /** Options in display order: export value, or [export value(s), label]. */
  options: (string | [string | string[], string])[];
  multi?: boolean;
  scale?: [string, string];
  /** Only rows that pass count (e.g. a follow-up shown to some). */
  where?: (r: Row) => boolean;
  /**
   * Money questions: the column holding each answer's currency. Only the currency most
   * respondents picked (of EUR, USD, GBP) is counted, and the question says so.
   */
  currency?: string;
  /** Maps a raw cell to an export value before counting (e.g. numbers → bands). */
  bin?: (cell: string) => string;
};

export type ChapterSpec = { id: string; title: string; pair: PairName; questions: Spec[] };

export const CURRENCIES = ["EUR", "USD", "GBP"];

/** The currency most respondents picked in `column` (ties: the first in CURRENCIES). */
export function topCurrency(rows: Row[], column: string): string {
  const n = CURRENCIES.map((c) => rows.filter((r) => (r[column] ?? "").trim() === c).length);
  return CURRENCIES[n.indexOf(Math.max(...n))];
}

function count(rows: Row[], s: Spec, id: string): Question {
  const ccy = s.currency ? topCurrency(rows, s.currency) : null;
  const pool = rows.filter((r) => (s.where ? s.where(r) : true) && (!ccy || (r[s.currency as string] ?? "").trim() === ccy));
  const others = CURRENCIES.filter((c) => c !== ccy).join(" and ");
  const note = ccy ? `In ${ccy}, the currency most people chose, used as the general reference. Answers in ${others} aren't counted here.` : null;
  const opts = s.options.map((o) => (Array.isArray(o) ? { keys: [o[0]].flat(), label: o[1] } : { keys: [o], label: o }));
  let n = 0;
  const value = opts.map(() => 0);
  for (const r of pool) {
    if (s.multi) {
      const hit = opts.map((o) => o.keys.some((k) => r[`${s.column} (${k})`] === "true"));
      if (!hit.some(Boolean)) continue;
      n++;
      hit.forEach((h, i) => h && value[i]++);
    } else {
      const raw = (r[s.column] ?? "").trim();
      const cell = raw && s.bin ? s.bin(raw) : raw;
      const at = opts.findIndex((o) => o.keys.includes(cell));
      if (at < 0) continue;
      n++;
      value[at]++;
    }
  }
  let options: Option[] = opts.map((o, i) => ({ label: o.label, value: value[i] }));
  // several answers: most picked first, "Other" last
  if (s.multi) options = [...options].sort((a, b) => Number(a.label === "Other") - Number(b.label === "Other") || b.value - a.value);
  return { id, text: s.text, chart: s.chart, n: Math.max(1, n), ...(s.multi ? { multi: true } : {}), ...(s.scale ? { scale: s.scale } : {}), ...(note ? { note } : {}), options };
}

/** Distinct cities, loosely normalised (case, accents, "City, Country", known aliases). */
export function cityCount(rows: Row[], column: string, aliases: Record<string, string> = {}): number {
  const set = new Set<string>();
  for (const r of rows) {
    const c = (r[column] ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .split(/[,(/]/)[0]
      .trim();
    if (c.length > 1) set.add(aliases[c] ?? c);
  }
  return set.size;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Nov – Dec" from the first and last submission dates ("Nov" if one month). */
export function fieldwork(rows: Row[], column = "Submitted at"): string {
  const ms = rows.map((r) => new Date(r[column].replace(" ", "T")).getMonth()).filter((m) => !Number.isNaN(m));
  const a = MONTHS[Math.min(...ms)];
  const b = MONTHS[Math.max(...ms)];
  return a === b ? a : `${a} – ${b}`;
}

/** Builds the report's survey from export rows, the chapter plan and the fixed meta. */
export function buildSurvey(rows: Row[], plan: ChapterSpec[], meta: Omit<Meta, "respondents">): Survey {
  let q = 0;
  const chapters: Chapter[] = plan.map((c, i) => ({
    id: c.id,
    number: String(i + 1).padStart(2, "0"),
    title: c.title,
    pair: c.pair,
    questions: c.questions.map((s) => count(rows, s, `q${String(++q).padStart(2, "0")}`)),
  }));
  return { meta: { ...meta, respondents: rows.length }, chapters };
}
