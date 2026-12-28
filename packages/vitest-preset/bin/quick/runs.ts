import { appendFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { listedReportSchema } from "#src/daily/testsListed.ts";
import {
  type FileText,
  fileTextSchema,
  type PackageFolder,
  type QuickRun,
  type TaskRan,
  testsSchema,
} from "#src/quick/quick.contract.ts";
import { reportSchema, tasksRan } from "#src/quick/ran.ts";
import { type TestReport, testReportOf } from "#src/reports.ts";
import { ROOT, textOf } from "./given.ts";
import { argumentsOf, ran } from "#bin/ran.ts";

/** What `pnpm quick` runs: moon's tasks, and the tests that were edited (slice-031g). */

export const NUMBERS = join(ROOT, ".check", "numbers");
const LOG = join(NUMBERS, "quick.log");
export const say = (line: ShownWords): void => {
  process.stdout.write(`${line}\n`);
};
/** An empty log, for this run's. */
export const begin = (): void => {
  mkdirSync(NUMBERS, { recursive: true });
  writeFileSync(LOG, "");
};

const REPORT = join(ROOT, ".moon", "cache", "runReport.json");
/** Whether moon has written its report since `begun`: its last one stays there where it didn't get as far as that. */
const hasWritten = (begun: ReturnType<typeof Date.now>) =>
  (statSync(REPORT, { throwIfNoEntry: false })?.mtimeMs ?? 0) >= begun;

/** The lines moon wrote of the tasks that failed. */
const linesOfWrong = (stdout: FileText, all: readonly TaskRan[]): readonly ShownWords[] => {
  const wrong = new Set(all.filter(({ how }) => how === "failed").map(({ task }) => String(task)));
  return stdout
    .split("\n")
    .filter((line) => wrong.has(line.split(" | ", 1)[0]?.trim() ?? ""))
    .map((line) => shownWords(line));
};

interface MoonRan {
  readonly tasks: readonly TaskRan[];
  /** moon's own report of it; null where it wrote none. */
  readonly report: FileText | null;
}
/** moon's run of these, past any that fails. What a failed one wrote is printed; the rest is in the log. */
export const moon = async (
  tasks: readonly TaskRan["task"][],
  more: readonly "--force"[],
): Promise<MoonRan> => {
  const begun = Date.now();
  const flags = ["exec", "--on-failure", "continue", "--summary", "none"];
  const args = argumentsOf(...flags, ...more, ...tasks);
  const { stdout, stderr } = await ran({ cwd: ROOT, command: "moon", args });
  appendFileSync(LOG, stdout + stderr);
  const written = hasWritten(begun);
  const report = written ? fileTextSchema.parse(readFileSync(REPORT, "utf8")) : null;
  const read = report === null ? { actions: [] } : reportSchema.parse(JSON.parse(report));
  const all = tasksRan(read, tasks);
  for (const line of linesOfWrong(stdout, all)) say(line);
  if (!written) say(shownWords(stderr));
  return { tasks: all, report };
};
/** How many tests a task's report says ran. */
export const testsRun = (folder: PackageFolder, kind: TestReport): QuickRun["unitTests"] => {
  const report = textOf(`packages/${folder}/${testReportOf(kind)}`);
  const { testResults } = listedReportSchema.parse(JSON.parse(report));
  const tests = testResults
    .flatMap(({ assertionResults }) => assertionResults)
    .filter(({ status }) => status === "passed" || status === "failed").length;
  return testsSchema.parse(tests);
};
