import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
import {
  type JudgedReport,
  printedAsJson,
  printedInWords,
  type ResultFrom,
  type SaysReadAt,
  withoutJson,
} from "#src/checks/checkPrinted.ts";
import { freeText } from "#src/declaredLeaves.ts";

/** A checker's report, printed, and its exit: in words, or with `--json` as its result (slice-023h). Every package's checkers use it, so it's here, in the one package they all have. */

const versionSchema = z.object({
  version: freeText("a tool's version, as its package.json has it"),
});
/** `oxlint 1.98.0`: a tool a count can move with, by the folder its `node_modules` is in. */
export const toolIn = (
  folder: URL,
  tool:
    | "oxlint"
    | "vite"
    | "vitest"
    | "oxc-parser"
    | "linkinator"
    | "@moonrepo/cli"
    | "knip"
    | "quickpickle",
): Checker["measuredBy"][number] => {
  const manifest = readFileSync(new URL(`node_modules/${tool}/package.json`, folder), "utf8");
  return `${tool} ${versionSchema.parse(JSON.parse(manifest)).version}`;
};

interface Checker extends Pick<ResultFrom, "checker" | "measuredBy"> {
  /** What the files at a root were read at, by the checker's own package (slice-066a). */
  readonly readAt: (root: Checked["root"]) => ReturnType<SaysReadAt>;
}
/** One, and the folder it checked. */
interface Checked extends Checker {
  readonly root: ReturnType<typeof resolve>;
}

/** A report as it was asked for, and its exit. */
export const writeReport = async (
  json: ReturnType<typeof withoutJson>["json"],
  report: JudgedReport,
  { checker, measuredBy, readAt, root }: Checked,
): Promise<void> => {
  // Whole seconds, as the shape has it.
  const countedAt = new Date().toISOString().replace(/\.\d+Z$/u, "Z");
  const from = { checker, measuredBy, countedAt, readAt: () => readAt(root) };
  const printing = json ? printedAsJson(report, from) : Promise.resolve(printedInWords(report));
  const { exit, stdout, stderr } = await printing;
  process.stdout.write(stdout);
  process.stderr.write(stderr);
  process.exitCode = exit;
};

/** The checker run on its own words, then printed. Its first word is the root, the working folder where there's none. */
export const printReport = async (
  checker: Checker,
  run: (argv: Readonly<typeof process.argv>) => JudgedReport | Promise<JudgedReport>,
): Promise<void> => {
  const { json, rest } = withoutJson(process.argv.slice(2));
  const report = await run(rest);
  await writeReport(json, report, { ...checker, root: resolve(rest[0] ?? ".") });
};
