import { appendFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { listedReportSchema } from "../../src/daily/testsListed.ts";
import {
  changedPathSchema,
  type EditedTest,
  type PackageFolder,
  type TaskRan,
  taskRanSchema,
  taskSchema,
} from "../../src/quick/quick.contract.ts";
import { tasksRan } from "../../src/quick/ran.ts";
import { testReportOf } from "../../src/reports.ts";
import { ROOT, textOf } from "./given.ts";
import { argumentsOf, ran } from "./ran.ts";

/** What `pnpm quick` runs: moon's tasks, and the tests that were edited (slice-031g). */

export const NUMBERS = join(ROOT, ".check", "numbers");
const LOG = join(NUMBERS, "quick.log");
export const say = (line: ShownWords) => process.stdout.write(`${line}\n`);
/** An empty log, for this run's. */
export const begin = () => {
  mkdirSync(NUMBERS, { recursive: true });
  writeFileSync(LOG, "");
};

/** moon's run of these, past any that fails. What a failed one wrote is printed; the rest is in the log. */
export const moon = async (tasks: readonly TaskRan["task"][], more: readonly "--force"[]) => {
  const report = join(ROOT, ".moon", "cache", "runReport.json");
  const begun = Date.now();
  const flags = ["exec", "--on-failure", "continue", "--summary", "none"];
  const args = argumentsOf(...flags, ...more, ...tasks);
  const { stdout, stderr } = await ran(ROOT, "moon", args);
  appendFileSync(LOG, stdout + stderr);
  // moon's last report stays there where it didn't get as far as writing one.
  const written = (statSync(report, { throwIfNoEntry: false })?.mtimeMs ?? 0) >= begun;
  const all = tasksRan(written ? JSON.parse(readFileSync(report, "utf8")) : { actions: [] }, tasks);
  const wrong = new Set(all.filter(({ how }) => how === "failed").map(({ task }) => String(task)));
  for (const line of stdout.split("\n"))
    if (wrong.has(line.split(" | ", 1)[0]?.trim() ?? "")) say(shownWords(line));
  if (!written) say(shownWords(stderr));
  return all;
};
/** The edited tests, a run for each package and kind, one after another beside moon's. */
export const runEdited = async (edited: readonly EditedTest[]): Promise<readonly TaskRan[]> => {
  const runs = new Map<TaskRan["task"], readonly ShownWords[]>();
  const add = (task: TaskRan["task"], paths: readonly ShownWords[]) =>
    runs.set(task, [...(runs.get(task) ?? []), ...paths]);
  for (const test of edited) {
    if (test.is === "file") {
      const [, folder, ...rest] = test.path.split("/");
      add(taskSchema.parse(`${folder}:${test.kind}`), [shownWords(rest.join("/"))]);
    } else {
      const from = shownWords(`../../${test.path}`);
      const lines =
        test.is === "feature" ? [from] : test.at.map((at) => shownWords(`${from}:${at}`));
      add(taskSchema.parse("dalbo:scenarios"), lines);
    }
  }
  const all: TaskRan[] = [];
  for (const [task, paths] of runs) {
    const [folder = "", kind = ""] = task.split(":");
    say(shownWords(`edited, on every store it could differ on: ${kind}: ${paths.join(" ")}`));
    const begun = Date.now();
    const report = join(NUMBERS, `quick-edited-${folder}-${kind}.json`);
    // Its own report, so the last whole run's isn't written over.
    const args = ["run", "--config", `vitest.${kind}.config.ts`, `--outputFile.json=${report}`];
    const { status, stdout, stderr } = await ran(
      changedPathSchema.parse(join(ROOT, "packages", folder)),
      "vitest",
      argumentsOf(...args, ...paths),
      { DALBO_TEST_RUN: "daily" },
    );
    if (status !== 0) say(shownWords(stdout + stderr));
    const how = status === 0 ? "passed" : status === null ? "not-started" : "failed";
    all.push(taskRanSchema.parse({ task, how, took: (Date.now() - begun) / 1000 }));
  }
  return all;
};
/** How many tests a task's report says ran. */
export const testsRun = (folder: PackageFolder, kind: Parameters<typeof testReportOf>[0]) =>
  listedReportSchema
    .parse(JSON.parse(textOf(`packages/${folder}/${testReportOf(kind)}`)))
    .testResults.flatMap(({ assertionResults }) => assertionResults)
    .filter(({ status }) => status === "passed" || status === "failed").length;
