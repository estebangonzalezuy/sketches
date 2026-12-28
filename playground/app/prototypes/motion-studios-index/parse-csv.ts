import type { Studio } from "./types";

/** Minimal RFC 4180 reader: quoted fields, doubled quotes, newlines inside quotes. */
export function readCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (src[i + 1] === '"') field += src[++i];
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      rows.push([...row, field.replace(/\r$/, "")]);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field || row.length) rows.push([...row, field]);
  const [head = [], ...body] = rows;
  return body.map((cells) => Object.fromEntries(head.map((key, i) => [key, cells[i] ?? ""])));
}

/** Spellings of one place found in the source, mapped to a single name. */
const PLACE_ALIASES: Record<string, string> = {
  "Rio De Janeiro": "Rio de Janeiro",
  "Taipei City": "Taipei",
  Köln: "Cologne",
  Warszawa: "Warsaw",
  "Zürich": "Zurich",
};

const cells = (cell: string) => cell.split(";").map((v) => v.trim()).map((v) => PLACE_ALIASES[v] ?? v);

const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

/** Several offices: "City; City" lines up with "Country; Country". */
function parseOffices(row: Record<string, string>): Studio["offices"] {
  const countries = cells(row.country);
  return cells(row.city)
    .map((city, i) => ({ city, country: countries[i] ?? "" }))
    .filter((o) => o.city || o.country);
}

export function slugify(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ł/gi, "l").replace(/ø/gi, "o").replace(/æ/gi, "ae").replace(/ß/g, "ss")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "studio";
}

function parseWebsite(cell: string): Pick<Studio, "website" | "domain"> {
  const raw = cell.trim();
  if (!raw) return { website: null, domain: null };
  const website = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return { website, domain: new URL(website).hostname.replace(/^www\./, "") };
  } catch {
    return { website: null, domain: null };
  }
}

const byName = new Intl.Collator("en", { sensitivity: "base", numeric: true, ignorePunctuation: true });

export function parseStudios(csv: string): Studio[] {
  const used = new Map<string, number>();
  return readCsv(csv)
    .sort((a, b) => byName.compare(a.name, b.name))
    .map((row) => {
      const base = slugify(row.name);
      const seen = (used.get(base) ?? 0) + 1;
      used.set(base, seen);
      const offices = parseOffices(row);
      return {
        id: Number(row.number),
        slug: seen > 1 ? `${base}-${seen}` : base,
        name: row.name.trim(),
        offices,
        cities: unique(offices.map((o) => o.city)),
        countries: unique(offices.map((o) => o.country)),
        ...parseWebsite(row.website),
        source: row.source || null,
      };
    });
}
