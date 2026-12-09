import raw from "./survey.json";
import { parseSurvey } from "./survey";

export const SLUG = "motion-now";

/** The survey, validated at import. Swap survey.json for the real results; same shape. */
export const survey = parseSurvey(raw);
export const questionCount = survey.chapters.reduce((a, c) => a + c.questions.length, 0);
