import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { INK, SOFT } from "./boil";

/** Every `url(#mn-…)` filter in the Motion, Now CSS must exist: Safari hides an element whose filter is missing. */
describe("boil filters", () => {
  const root = join(__dirname, "../../..");
  const css = [join(root, "lib/motion-now/brand.css")];
  for (const d of readdirSync(join(root, "app/prototypes")).filter((n) => n.startsWith("motion-now"))) {
    for (const f of readdirSync(join(root, "app/prototypes", d)).filter((n) => n.endsWith(".css"))) css.push(join(root, "app/prototypes", d, f));
  }
  const ids = new Set([SOFT.id, ...INK.map((k) => k.id)].flatMap((id) => [0, 1, 2].map((i) => `${id}${i}`)));
  it("defines every filter the CSS points at", () => {
    const used = css.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/url\(#(mn-[a-z-]+\d)\)/g)].map((m) => m[1]));
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((id) => !ids.has(id))).toEqual([]);
  });
});
