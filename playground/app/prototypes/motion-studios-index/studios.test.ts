import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { citiesIn } from "./cities";
import { studios } from "./data";
import { facetOptions, filterStudios, sortStudios } from "./filters";
import { projectPlace } from "./land";
import { parseStudios, readCsv } from "./parse-csv";
import { clusterPins, placesOf } from "./pins";
import { EMPTY, parseSearch, toSearch } from "./url-state";

const csv = readFileSync(new URL("./data/studios.csv", import.meta.url), "utf8");

describe("data", () => {
  it("studios.json is up to date with the CSV", () => {
    expect(studios).toEqual(parseStudios(csv));
    expect(studios).toHaveLength(readCsv(csv).length);
  });
  it("has unique slugs and clean names", () => {
    expect(new Set(studios.map((s) => s.slug)).size).toBe(studios.length);
    expect(studios.filter((s) => /[<>\\]/.test(s.name))).toEqual([]);
  });
  it("leaves unknown fields empty", () => {
    const blank = readCsv(csv).filter((r) => !r.website).length;
    expect(studios.filter((s) => s.website === null)).toHaveLength(blank);
  });
  it("reads quoted CSV fields", () => {
    expect(readCsv('a,b\n"x, ""y""","1\n2"\n')).toEqual([{ a: 'x, "y"', b: "1\n2" }]);
  });
  it("lines up offices with their countries", () => {
    const [s] = parseStudios("number,name,city,region,country,website\n1,A,London; New York,,United Kingdom; United States,a.tv\n");
    expect(s.offices).toEqual([
      { city: "London", country: "United Kingdom" },
      { city: "New York", country: "United States" },
    ]);
  });
});

describe("sources", () => {
  it("backs every added studio with a page, and only those", () => {
    for (const s of studios) expect(Boolean(s.source?.startsWith("https://"))).toBe(s.id > 500);
  });
});

describe("filters", () => {
  it("filters by country and ignores accents in search", () => {
    const spain = filterStudios(studios, { ...EMPTY, country: "Spain" });
    expect(spain.length).toBeGreaterThan(0);
    expect(spain.every((s) => s.countries.includes("Spain"))).toBe(true);
    expect(filterStudios(studios, { ...EMPTY, q: "sao paulo" }).length).toBeGreaterThan(0);
  });
  it("counts what each option would return", () => {
    const f = { ...EMPTY, country: "Spain" };
    for (const { value, count } of facetOptions(studios, f, "city")) {
      expect(filterStudios(studios, { ...f, city: value })).toHaveLength(count);
    }
  });
});

describe("sorting", () => {
  it("keeps every studio and puts blanks last", () => {
    const byCity = sortStudios(studios, "city");
    expect(byCity).toHaveLength(studios.length);
    expect(byCity.at(-1)?.cities).toEqual([]);
  });
});

describe("cities", () => {
  it("counts what choosing a country and a city returns", () => {
    for (const country of new Set(studios.flatMap((s) => s.countries))) {
      for (const { value, count } of citiesIn(country, studios)) {
        expect(filterStudios(studios, { q: "", country, city: value }), value).toHaveLength(count);
      }
    }
  });
});

describe("map", () => {
  const places = placesOf(studios, "", projectPlace);
  it("has coordinates for all but a handful of cities", () => {
    const missing = new Set<string>();
    placesOf(studios, "", (key) => (projectPlace(key) ?? missing.add(key), null));
    expect([...missing].sort()).toEqual(["Israel|Yanuv", "South Africa|Twee Riviere", "United States|Newport"]);
  });
  it("clusters without losing studios, and keeps pins apart", () => {
    const pins = clusterPins(places, { x: 0, y: 0, k: 1.2, width: 1200 });
    const total = (list: { count: number }[]) => list.reduce((n, p) => n + p.count, 0);
    expect(total(pins)).toBe(total(places));
    expect(pins.length).toBeLessThan(places.length);
    for (const a of pins) for (const b of pins) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(44);
  });
});

describe("url state", () => {
  it("round-trips", () => {
    const s = { ...EMPTY, q: "a & b", country: "Spain", studio: "buck", saved: true, view: "map" as const };
    expect(parseSearch(toSearch(s))).toEqual(s);
    expect(toSearch(EMPTY)).toBe("");
  });
});
