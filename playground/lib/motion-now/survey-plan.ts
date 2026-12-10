import type { Band } from "./money";
import type { ChapterSpec } from "./tally";

/**
 * Which Tally questions the report shows, in which chapter, with which chart and labels.
 * Column titles are the export's headers, verbatim. Re-run `npm run motion-now:survey -- <csv>`
 * after a new export; edit this file to change the report's questions.
 */


/** Billed days a month → bands. */
function dayBand(cell: string): string {
  const d = Number(cell);
  if (!Number.isFinite(d)) return "";
  if (d <= 5) return "0–5";
  if (d <= 10) return "6–10";
  if (d <= 15) return "11–15";
  if (d <= 20) return "16–20";
  return "21+";
}

const DAY_RATE: Band[] = [["Under 150", 0, 150], ["150–249", 150, 250], ["250–349", 250, 350], ["350–449", 350, 450], ["450–549", 450, 550], ["550–699", 550, 700], ["700+", 700, Infinity]];
const SALARY: Band[] = [["Under 25,000", 0, 25000], ["25,000–39,999", 25000, 40000], ["40,000–54,999", 40000, 55000], ["55,000–69,999", 55000, 70000], ["70,000–89,999", 70000, 90000], ["90,000–119,999", 90000, 120000], ["120,000+", 120000, Infinity]];

const GOT_WORK = "How did you get your last three projects, or your current job?";
const TOOLS = "Which tools do you use most?";

export const PLAN: ChapterSpec[] = [
  {
    id: "who",
    title: "Who we are",
    pair: "red",
    questions: [
      { text: "What's your main role?", chart: "waffle", column: "What's your main role?", options: ["Motion designer", ["Director or AD", "Director / AD"], "3D artist", "Studio owner", [["Animator", "Student"], "Other"]] },
      { text: "How many years have you been working in motion?", chart: "columns", column: "How many years have you been working in motion?", options: ["0–2", "3–7", "8–15", "15+"] },
      { text: "Which region do you live in?", chart: "rows", column: "Which region do you live in?", options: ["Europe", "South America", "North America", "Asia", "Oceania", "Africa"] },
      { text: "How big is your team?", chart: "columns", column: "Team size", options: [["1", "Just me"], "2–5", "6–15", "16+"] },
    ],
  },
  {
    id: "work",
    title: "How we work",
    pair: "sky",
    questions: [
      { text: "How do you work today?", chart: "waffle", column: "How do you work today?", options: ["Freelance", "At a studio", ["In-house at a brand", "In-house"], "Mixed"] },
      { text: "How did you get your last three projects, or your current job?", chart: "rows", column: GOT_WORK, multi: true, options: ["Network or referrals", "LinkedIn", ["A studio or agency reached out", "A studio reached out"], ["Instagram or another social network", "Social media"], "Cold outreach", "Job applications", "Website or portfolio", "Recruiter", ["Platforms (Malt or others)", "Platforms"]] },
      { text: "How many days do you bill in a typical month?", chart: "columns", column: "How many days do you bill in a typical month?", bin: dayBand, options: ["0–5", "6–10", "11–15", "16–20", "21+"] },
      { text: "What was your longest unplanned gap without work last year?", chart: "columns", column: "What was your longest unplanned gap without work last year?", options: ["No gaps", ["Less than 1 month", "< 1 month"], ["1–3 months", "1–3 months"], ["More than 3 months", "3+ months"]] },
    ],
  },
  {
    id: "money",
    title: "Money",
    pair: "sun",
    questions: [
      { text: "What's your usual day rate?", chart: "columns", column: "What's your usual day rate?", money: { currency: "Currency", bands: DAY_RATE }, options: [["Under 150", "< 150"], "150–249", "250–349", "350–449", "450–549", "550–699", "700+"] },
      { text: "What's your gross annual salary?", chart: "columns", column: "What's your gross annual salary?", money: { currency: "Currency (2)", bands: SALARY }, options: [["Under 25,000", "< 25k"], ["25,000–39,999", "25–40k"], ["40,000–54,999", "40–55k"], ["55,000–69,999", "55–70k"], ["70,000–89,999", "70–90k"], [["90,000–119,999", "120,000+"], "90k+"]] },
      { text: "In the past year, did your rate or salary…", chart: "waffle", column: "In the past year, did your rate or salary…", options: ["Go up", "Stay the same", "Go down"] },
      { text: "Have your clients' motion budgets…", chart: "waffle", column: "Have your clients' motion budgets…", options: ["Gone up", "Stayed the same", "Gone down"] },
    ],
  },
  {
    id: "tools",
    title: "Tools & AI",
    pair: "red",
    questions: [
      { text: "Which tools do you use most?", chart: "rows", column: TOOLS, multi: true, options: ["After Effects", "Figma", "AI tools", "Cavalry", "Cinema 4D", "Blender", "Rive", "Unreal", "Other"] },
      { text: "How often do you use AI in your work?", chart: "waffle", column: "How often?", where: (r) => r["Do you use AI in your work?"] === "Yes", options: ["Every day", "Several times a week", "About once a week", "Now and then"] },
      { text: "Have you lost any project because of AI?", chart: "waffle", column: "Have you lost any project because of AI?", options: ["Yes", "No", "Not sure"] },
      { text: "Have you built your own tools with AI (vibe coding)?", chart: "rows", column: "Have you built your own tools with AI (vibe coding) for your motion work? E.g. scripts, plugins, expressions, small apps.", options: [["Yes, I use them regularly", "Yes, regularly"], ["Yes, I've tried a few", "Tried a few"], ["Not yet, but I want to", "Not yet, want to"], ["No, not interested", "Not interested"]] },
    ],
  },
  {
    id: "next",
    title: "What comes next",
    pair: "sky",
    questions: [
      { text: "Over the next 3 to 5 years, the craft of motion will be…", chart: "waffle", column: "Over the next 3 to 5 years, the craft of motion will be…", options: [["Growing: more demand and more room for craft", "Growing"], ["Stable: similar to today", "Stable"], ["Challenged: under pressure, but it will adapt", "Challenged"], ["Shrinking: less work for motion designers", "Shrinking"]] },
      { text: "How do you see the next 6 months of work?", chart: "columns", column: "How do you see the next 6 months of work?", scale: ["Worse", "Better"], options: ["1", "2", "3", "4", "5"] },
      { text: "Would you consider changing how you work next year?", chart: "rows", column: "Would you consider changing how you work next year?", options: [["No, I'll stay as I am", "No, I'll stay"], ["Yes, to a permanent role", "Yes, to a permanent role"], ["Yes, to freelance", "Yes, to freelance"], "Not sure"] },
      { text: "How has demand changed?", chart: "waffle", column: "How has demand changed?", options: ["Gone up", "Stayed the same", "Gone down"] },
    ],
  },
];

/** Cities typed in more than one way. */
export const CITY_ALIASES: Record<string, string> = { bcn: "barcelona", "belo horioznte": "belo horizonte", la: "los angeles", "new york city": "new york", nyc: "new york", montreal: "montreal" };
