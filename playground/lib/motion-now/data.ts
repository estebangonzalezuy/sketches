import raw from "./survey.json";
import { parseSurvey, shares } from "./survey";

/** The survey, validated at import. Swap survey.json for the real results; same shape. */
export const survey = parseSurvey(raw);
export const questionCount = survey.chapters.reduce((a, c) => a + c.questions.length, 0);
export const allQuestions = survey.chapters.flatMap((c) => c.questions);

/** Answer shares of a question, by id, as plain numbers (for colouring posters). */
export function pctsOf(id: string): number[] {
  const q = allQuestions.find((x) => x.id === id);
  return q ? shares(q).map((s) => s.pct) : [];
}
