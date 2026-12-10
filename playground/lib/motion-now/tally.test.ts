import { describe, expect, it } from "vitest";
import { buildSurvey, cityCount, fieldwork, parseCsv, topCurrency, type ChapterSpec } from "./tally";

const CSV = `﻿Submitted at,Role,City,Tools,Tools (AE),Tools (Figma),Note
2026-11-12 10:00:00,Motion designer,"Barcelona, Spain","AE, Figma",true,true,"said ""hi""
twice"
2026-12-01 09:00:00,Director or AD,bcn,AE,true,false,
2026-12-02 09:00:00,,Madrid,,false,false,
`;

const PLAN: ChapterSpec[] = [
  {
    id: "who",
    title: "Who",
    pair: "red",
    questions: [
      { text: "Role", chart: "waffle", column: "Role", options: ["Motion designer", ["Director or AD", "Director"]] },
      { text: "Tools", chart: "rows", column: "Tools", multi: true, options: [["Figma", "Figma"], ["AE", "After Effects"]] },
    ],
  },
];

describe("tally export", () => {
  const rows = parseCsv(CSV);
  it("parses quoted cells, doubled quotes and newlines", () => {
    expect(rows).toHaveLength(3);
    expect(rows[0].Note).toBe('said "hi"\ntwice');
    expect(rows[0].City).toBe("Barcelona, Spain");
  });
  it("counts answered rows only, multi from option columns sorted by count", () => {
    const s = buildSurvey(rows, PLAN, { title: "", publisher: "", shortName: "", launch: "", cities: 1, fieldwork: "", surveyUrl: "", squareValue: 1 });
    const [role, tools] = s.chapters[0].questions;
    expect(role).toMatchObject({ id: "q01", n: 2, options: [{ value: 1 }, { label: "Director", value: 1 }] });
    expect(tools.multi).toBe(true);
    expect(tools.n).toBe(2);
    expect(tools.options.map((o) => o.label)).toEqual(["After Effects", "Figma"]);
    expect(s.meta.respondents).toBe(3);
  });
  it("counts cities with aliases and finds the fieldwork months", () => {
    expect(cityCount(rows, "City", { bcn: "barcelona" })).toBe(2);
    expect(fieldwork(rows)).toBe("Nov – Dec");
  });
});

describe("topCurrency", () => {
  it("picks the currency most rows chose, ignoring Other and blanks", () => {
    const rows = [{ C: "USD" }, { C: "EUR" }, { C: "USD" }, { C: "Other" }, { C: "Other" }, { C: "Other" }, { C: "" }];
    expect(topCurrency(rows, "C")).toBe("USD");
  });
});
