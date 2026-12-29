import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
import {
  type AsksGit,
  type JudgedReport,
  printedAsJson,
  printedInWords,
  type ResultFrom,
  withoutJson,
} from "#src/checks/checkPrinted.ts";
import { freeText, shownWords } from "#src/declaredLeaves.ts";

/** A checker's report, printed, and its exit: in words, or with `--json` as its result (slice-023h). Every package's checkers use it, so it's here, in the one package they all have. */

const gitSaid = (root: Checked["root"], question: Parameters<AsksGit>[0]): ReturnType<AsksGit> => {
  const { status, stdout } = spawnSync("git", question.split(" "), {
    cwd: root,
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  return status === 0 ? shownWords(stdout) : null;
};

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

type Checker = Pick<ResultFrom, "checker" | "measuredBy">;
/** One, and the folder it checked. */
interface Checked extends Checker {
  readonly root: ReturnType<typeof resolve>;
}

/** A report as it was asked for, and its exit. */
export const writeReport = (
  json: ReturnType<typeof withoutJson>["json"],
  report: JudgedReport,
  { checker, measuredBy, root }: Checked,
): void => {
  // Whole seconds, as the shape has it.
  const countedAt = new Date().toISOString().replace(/\.\d+Z$/u, "Z");
  const git: AsksGit = (question) => gitSaid(root, question);
  const { exit, stdout, stderr } = json
    ? printedAsJson(report, { checker, measuredBy, countedAt, git })
    : printedInWords(report);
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
  const ran = await run(rest);
  writeReport(json, ran, { ...checker, root: resolve(rest[0] ?? ".") });
};
