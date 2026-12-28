/** One city and the country it is in. Either can be blank in the source. */
export type Office = { city: string; country: string };

export type Studio = {
  /** 1 to 500: its number in the School of Motion book. Above that: added from the web. */
  id: number;
  slug: string;
  name: string;
  offices: Office[];
  cities: string[];
  countries: string[];
  website: string | null;
  domain: string | null;
  /** Page that backs an added studio; null when it comes from the book. */
  source: string | null;
};

export type Filters = { q: string; country: string; city: string };

export type FacetKey = "country" | "city";

export type View = "table" | "columns" | "map" | "about";

export type SortKey = "name" | "city" | "country";

/** Everything the URL query holds. The three views share it, so switching keeps your place. */
export type UrlState = Filters & { saved: boolean; view: View; sort: SortKey; studio: string };

export type FacetOption = { value: string; count: number };

/** What the visitor keeps about a studio, in their own browser. */
export type Mark = { saved: boolean; note: string };
export type Marks = Record<string, Mark>;
