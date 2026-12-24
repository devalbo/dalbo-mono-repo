import { appendFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { listedReportSchema } from "../../src/daily/testsListed.ts";
import { type EditedTest, type TaskRan, taskRanSchema } from "../../src/quick/quick.contract.ts";
import { tasksRan } from "../../src/quick/ran.ts";
import { testReportOf } from "../../src/reports.ts";
import { ROOT, textOf } from "./given.ts";
import { ran } from "./ran.ts";

/** What `pnpm quick` runs: moon's tasks, and the tests that were edited (slice-031g). */

export const NUMBERS = join(ROOT, ".check", "numbers");
const LOG = join(NUMBERS, "quick.log");
export const say = (line: string) => process.stdout.write(`${line}\n`);
/** An empty log, for this run's. */
export const begin = () => {
  mkdirSync(NUMBERS, { recursive: true });
  writeFileSync(LOG, "");
};

/** moon's run of these, past any that fails. What a failed one wrote is printed; the rest is in the log. */
export const moon = async (tasks: readonly TaskRan["task"][], more: readonly string[]) => {
  const report = join(ROOT, ".moon", "cache", "runReport.json");
  const begun = Date.now();
  const args = ["exec", "--on-failure", "continue", "--summary", "none", ...more, ...tasks];
  const { stdout, stderr } = await ran(ROOT, "moon", args);
  appendFileSync(LOG, stdout + stderr);
  // moon's last report stays there where it didn't get as far as writing one.
  const written = (statSync(report, { throwIfNoEntry: false })?.mtimeMs ?? 0) >= begun;
  const all = tasksRan(written ? JSON.parse(readFileSync(report, "utf8")) : { actions: [] }, tasks);
  const wrong = new Set(all.filter(({ how }) => how === "failed").map(({ task }) => String(task)));
  for (const line of stdout.split("\n"))
    if (wrong.has(line.split(" | ", 1)[0]?.trim() ?? "")) say(line);
  if (!written) say(stderr);
  return all;
};
/** The edited tests, a run for each package and kind, one after another beside moon's. */
export const runEdited = async (edited: readonly EditedTest[]): Promise<readonly TaskRan[]> => {
  const runs = new Map<string, readonly string[]>();
  const add = (task: string, paths: readonly string[]) =>
    runs.set(task, [...(runs.get(task) ?? []), ...paths]);
  for (const test of edited) {
    if (test.is === "file") {
      const [, folder, ...rest] = test.path.split("/");
      add(`${folder}:${test.kind}`, [rest.join("/")]);
    } else {
      const from = `../../${test.path}`;
      add("dalbo:scenarios", test.is === "feature" ? [from] : test.at.map((at) => `${from}:${at}`));
    }
  }
  const all: TaskRan[] = [];
  for (const [task, paths] of runs) {
    const [folder = "", kind = ""] = task.split(":");
    say(`edited, on every store it could differ on: ${kind}: ${paths.join(" ")}`);
    const begun = Date.now();
    const report = join(NUMBERS, `quick-edited-${folder}-${kind}.json`);
    // Its own report, so the last whole run's isn't written over.
    const args = ["run", "--config", `vitest.${kind}.config.ts`, `--outputFile.json=${report}`];
    const { status, stdout, stderr } = await ran(
      join(ROOT, "packages", folder),
      "vitest",
      [...args, ...paths],
      { DALBO_TEST_RUN: "daily" },
    );
    if (status !== 0) say(stdout + stderr);
    const how = status === 0 ? "passed" : status === null ? "not-started" : "failed";
    all.push(taskRanSchema.parse({ task, how, took: (Date.now() - begun) / 1000 }));
  }
  return all;
};
/** How many tests a task's report says ran. */
export const testsRun = (folder: string, kind: Parameters<typeof testReportOf>[0]): number =>
  listedReportSchema
    .parse(JSON.parse(textOf(`packages/${folder}/${testReportOf(kind)}`)))
    .testResults.flatMap(({ assertionResults }) => assertionResults)
    .filter(({ status }) => status === "passed" || status === "failed").length;
