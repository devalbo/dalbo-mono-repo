import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import {
  changedPathSchema,
  type EditedTest,
  type TaskRan,
  taskRanSchema,
  taskSchema,
} from "#src/quick/quick.contract.ts";
import { argumentsOf, type Ended, ran } from "#bin/ran.ts";
import { ROOT } from "./given.ts";
import { NUMBERS, say } from "./runs.ts";

/** The tests that were edited, each run by itself (slice-031g). */

type Task = TaskRan["task"];
type Paths = readonly ShownWords[];

const asRun = (test: EditedTest): readonly [Task, Paths] => {
  if (test.is === "file") {
    const [, folder, ...rest] = test.path.split("/");
    return [taskSchema.parse(`${folder}:${test.kind}`), [shownWords(rest.join("/"))]];
  }
  const from = shownWords(`../../${test.path}`);
  const lines = test.is === "feature" ? [from] : test.at.map((at) => shownWords(`${from}:${at}`));
  return [taskSchema.parse("dalbo:scenarios"), lines];
};

/** What each task is to run, those of one task together. */
const byTask = (edited: readonly EditedTest[]): ReadonlyMap<Task, Paths> => {
  const runs = new Map<Task, Paths>();
  for (const [task, paths] of edited.map((test) => asRun(test)))
    runs.set(task, [...(runs.get(task) ?? []), ...paths]);
  return runs;
};

const howEnded = (status: Ended["status"]): TaskRan["how"] => {
  if (status === null) return "not-started";
  return status === 0 ? "passed" : "failed";
};

const runOne = async (task: Task, paths: Paths): Promise<TaskRan> => {
  const [folder = "", kind = ""] = task.split(":");
  say(shownWords(`edited, on every store it could differ on: ${kind}: ${paths.join(" ")}`));
  const begun = Date.now();
  // Its own report, so the last whole run's isn't written over.
  const report = join(NUMBERS, `quick-edited-${folder}-${kind}.json`);
  const args = ["run", "--config", `vitest.${kind}.config.ts`, `--outputFile.json=${report}`];
  const { status, stdout, stderr } = await ran({
    cwd: changedPathSchema.parse(join(ROOT, "packages", folder)),
    command: "vitest",
    args: argumentsOf(...args, ...paths),
    env: { DALBO_TEST_RUN: "daily" },
  });
  if (status !== 0) say(shownWords(stdout + stderr));
  return taskRanSchema.parse({
    task,
    how: howEnded(status),
    took: (Date.now() - begun) / 1000,
  });
};

/** The edited tests, a run for each package and kind, one after another beside moon's. */
export const runEdited = async (edited: readonly EditedTest[]): Promise<readonly TaskRan[]> => {
  const all: TaskRan[] = [];
  for (const [task, paths] of byTask(edited)) {
    const result = await runOne(task, paths);
    all.push(result);
  }
  return all;
};
