import { allQuestions } from "@/lib/motion-now/data";

/** Questions offered in the hero to colour the crowd by (ids from survey.json). */
export const HERO_IDS = ["q03", "q05", "q13", "q16"];
export const heroQuestions = HERO_IDS.map((id) => allQuestions.find((q) => q.id === id)).filter((q) => q !== undefined);

/** Respondents per hero dot. */
export const PER_DOT = 10;

/** Short chip labels for the hero questions. */
export const HERO_CHIPS: Record<string, string> = { q03: "What we do", q05: "Employment", q13: "AI use", q16: "In five years" };

export const OUTRO_ID = "not-counted";
