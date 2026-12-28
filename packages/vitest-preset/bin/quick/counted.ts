import {
  changedPathSchema,
  folderSchema,
  type PackageFolder,
  type QuickRun,
  type TaskRan,
  testsSchema,
  whyNotToldSchema,
} from "#src/quick/quick.contract.ts";
import { coverageSeen, coverageSummarySchema } from "#src/quick/ran.ts";
import { contractSumSchema, type Sums } from "#src/quick/runs.ts";
import { testsLeftOut } from "#src/quick/tasks.ts";
import type { TestReport } from "#src/reports.ts";
import { names, packages, ROOT, type spansNow, textOf, withContract } from "./given.ts";
import { testsRun } from "./runs.ts";

/** What came of a quick run, read from what each of its tasks wrote (slice-031g). */

const folderOf = (task: TaskRan["task"]): PackageFolder =>
  folderSchema.parse(task.split(":", 1)[0]);
const ofKind = (all: readonly TaskRan[], kind: "quick-unit" | "scenarios-quick") =>
  all.filter(({ task }) => task.endsWith(`:${kind}`));

/** How many tests of a kind ran now: one that was cached ran none. */
export const testsIn = (
  all: readonly TaskRan[],
  kind: Parameters<typeof ofKind>[1],
  report: TestReport,
): QuickRun["unitTests"] =>
  testsSchema.parse(
    ofKind(all, kind)
      .filter(({ how }) => how === "passed" || how === "failed")
      .reduce((sum, { task }) => sum + testsRun(folderOf(task), report), 0),
  );

/** What the unit tests that passed now cover. */
export const coverageIn = (all: readonly TaskRan[]): QuickRun["coverage"] => {
  const summaries = ofKind(all, "quick-unit")
    .filter(({ how }) => how === "passed")
    .map(({ task }) => {
      const text = textOf(`packages/${folderOf(task)}/.check/coverage-quick/coverage-summary.json`);
      return coverageSummarySchema.parse(JSON.parse(text));
    });
  return coverageSeen(summaries, changedPathSchema.parse(ROOT));
};

/** Each package's contract, by the sum its task wrote. */
export const sumsNow = (): Sums =>
  Object.fromEntries(
    packages.flatMap(({ name, folder }) => {
      const sum = contractSumSchema.safeParse(textOf(`packages/${folder}/.check/contract.sum`));
      return withContract.some((one) => String(one) === folder) && sum.success
        ? [[name, sum.data]]
        : [];
    }),
  );

/** Each package whose contract can't be told, and why. */
export const notTold = (): QuickRun["notTold"] =>
  withContract.flatMap((name) => {
    const why = textOf(`packages/${name}/.check/contract.why`).trim();
    return why === ""
      ? []
      : [{ package: folderSchema.parse(name), why: whyNotToldSchema.parse(why) }];
  });

/** The tests a check has and this leaves out, and how many scenarios of them. */
export const notRunOf = (
  spans: Awaited<ReturnType<typeof spansNow>>,
  scenarios: QuickRun["scenarios"],
): QuickRun["notRun"] => {
  const all = Object.values(spans)
    .flat()
    .filter(({ is, runs }) => is === "scenario" && runs).length;
  return testsLeftOut(names.placesNow).map((task) => ({
    task,
    tests: task === "dalbo:scenarios" ? testsSchema.parse(all - scenarios) : null,
  }));
};
