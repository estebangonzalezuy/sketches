/** The site's three field colours: red, sky blue, sun yellow (type is always black). */
export type PairName = "red" | "sky" | "sun";
export type ChartKind = "waffle" | "rows" | "columns";

export type Option = { label: string; value: number };

export type Question = {
  id: string;
  text: string;
  chart: ChartKind;
  /** Respondents who answered this question. Percentages are of n. */
  n: number;
  /** Several answers allowed: shares add up to more than 100%. */
  multi?: boolean;
  /** Labels for the two ends of a 1–5 scale. */
  scale?: [string, string];
  /** A line under the question (e.g. which currency the answers are in). */
  note?: string;
  options: Option[];
};

export type Chapter = {
  id: string;
  number: string;
  title: string;
  pair: PairName;
  questions: Question[];
};

export type Meta = {
  title: string;
  publisher: string;
  shortName: string;
  launch: string;
  respondents: number;
  /** Distinct cities respondents named. */
  cities: number;
  fieldwork: string;
  surveyUrl: string;
  /** Respondents one cover square stands for. */
  squareValue: number;
};

export type Survey = { meta: Meta; chapters: Chapter[] };

/** An option with its share of n, in whole percent. */
export type Share = Option & { pct: number };

/** One square of a chart, in grid cells. `size` is 0–1 of a cell. */
export type Cell = { x: number; y: number; size: number; group: number };
