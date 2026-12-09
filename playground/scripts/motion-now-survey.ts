/**
 * Rebuilds lib/motion-now/survey.json from a Tally CSV export.
 *   npm run motion-now:survey -- path/to/export.csv
 * Only counts are written; free-text answers and personal fields never leave the CSV.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CITY_ALIASES, PLAN } from "../lib/motion-now/survey-plan";
import { parseSurvey } from "../lib/motion-now/survey";
import { buildSurvey, cityCount, fieldwork, parseCsv } from "../lib/motion-now/tally";

const file = process.argv[2];
if (!file) throw new Error("usage: npm run motion-now:survey -- <tally-export.csv>");
const out = join(__dirname, "../lib/motion-now/survey.json");
const prev = JSON.parse(readFileSync(out, "utf8"));
const rows = parseCsv(readFileSync(file, "utf8"));
const survey = parseSurvey(
  buildSurvey(rows, PLAN, {
    ...prev.meta,
    cities: cityCount(rows, "Which city?", CITY_ALIASES),
    fieldwork: fieldwork(rows),
  }),
);
writeFileSync(out, JSON.stringify(survey, null, 2) + "\n");
console.log(`survey.json: ${survey.meta.respondents} respondents, ${survey.meta.cities} cities, ${survey.chapters.flatMap((c) => c.questions).length} questions`);
