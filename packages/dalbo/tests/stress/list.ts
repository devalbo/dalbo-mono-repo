import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type StressCase, stressCasesIn } from "./judging/cases.ts";
import { rulesOut } from "./judging/tries.ts";

/** `pnpm stress:list` (slice-031e): each stress case, where it is, its tries and what they rule out. None is run. */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..");
const FOLDER = join("docs", "dalbo", "features", "stress");

const triesOf = ({ tries }: StressCase): string =>
  typeof tries === "string"
    ? `${tries}, so every one a day`
    : `${tries} tries, which rule out a fault seen 1 time in ${rulesOut(tries)} or more`;

/** The line its scenario is on, which its ID is tagged above. */
const lineOf = (text: string, { title }: StressCase): number =>
  text.split("\n").findIndex((line) => line.trim() === `Scenario: ${title}`) + 1;

for (const file of globSync("*.feature", { cwd: join(ROOT, FOLDER) }).toSorted()) {
  const text = readFileSync(join(ROOT, FOLDER, file), "utf8");
  for (const one of stressCasesIn(text)) {
    const at = `${join(FOLDER, file)}:${lineOf(text, one)}`;
    process.stdout.write(`${one.id}  ${one.title}\n  ${triesOf(one)}\n  ${at}\n`);
  }
}
