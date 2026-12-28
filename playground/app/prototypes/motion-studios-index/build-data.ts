/**
 * Turns data/studios.csv into data/studios.json. Run it after editing the CSV:
 *   npx tsx app/prototypes/motion-studios-index/build-data.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseStudios } from "./parse-csv";

const dir = join(process.cwd(), "app/prototypes/motion-studios-index/data");
const studios = parseStudios(readFileSync(join(dir, "studios.csv"), "utf8"));
writeFileSync(join(dir, "studios.json"), `[\n${studios.map((s) => JSON.stringify(s)).join(",\n")}\n]\n`);
console.log(`studios.json: ${studios.length} studios`);
