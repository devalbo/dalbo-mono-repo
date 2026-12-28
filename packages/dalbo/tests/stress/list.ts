import { globSync, type PathLike, readFileSync } from "node:fs";
import { join } from "node:path";
import { type FileText, fileTextSchema } from "dalbo-facts";
import type { z } from "zod";
import { type StressCase, stressCasesIn } from "#tests/stress/judging/cases.ts";
import { triesSchema } from "#tests/stress/judging/daily.contract.ts";
import { fullStoreIn } from "#tests/stress/judging/setting.ts";
import { rulesOut } from "#tests/stress/judging/tries.ts";

/** `pnpm stress:list` (slice-031e): each stress case, where it is, its tries and what they rule out. None is run. */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..");
const textOf = (file: PathLike) =>
  fileTextSchema.parse(readFileSync(join(ROOT, String(file)), "utf8"));
const FOLDER = join("docs", "dalbo", "features", "stress");

const times = (tries: z.input<typeof triesSchema>) =>
  `${tries} tries, which rule out a fault seen 1 time in ${rulesOut(triesSchema.parse(tries))} or more`;
const triesOf = ({ tries }: StressCase) => {
  if (tries === "a step each") return `${tries}, so every one a day`;
  return tries === "the setting"
    ? `${times(fullStoreIn(textOf("packages/dalbo/tests/stress/stress.json")).tries)}, by the setting`
    : times(tries);
};

/** The line its scenario is on, which its ID is tagged above. */
const lineOf = (text: FileText, { title }: StressCase) =>
  text.split("\n").findIndex((line) => line.trim() === `Scenario: ${title}`) + 1;

for (const file of globSync("*.feature", { cwd: join(ROOT, FOLDER) }).toSorted()) {
  const text = textOf(join(FOLDER, file));
  for (const one of stressCasesIn(text)) {
    const at = `${join(FOLDER, file)}:${lineOf(text, one)}`;
    process.stdout.write(`${one.id}  ${one.title}\n  ${triesOf(one)}\n  ${at}\n`);
  }
}
