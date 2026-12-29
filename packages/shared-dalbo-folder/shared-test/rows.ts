import { randomUUID } from "node:crypto";
import type { z } from "zod";
import {
  checkRunIdSchema,
  checkRunSchema,
  momentSchema,
  type RunAndSuites,
  type Suite,
  suiteIdSchema,
  suiteSchema,
  type TakenWorker,
  takenWorkerSchema,
} from "#src/sharedRecord.contract.ts";

/** Rows of the record as the cases need them (slice-031h2): each whole, but for what's given. */

/** A row's columns as they're written, each read by the schema as the row is made. */
export type RunGiven = Partial<z.input<typeof checkRunSchema>>;
export type SuiteGiven = Partial<z.input<typeof suiteSchema>>;

const AT = "2026-12-24T14:57:00.000Z";
const AT_START = momentSchema.parse(AT);

/** A run started by `check`, in `workspace`. */
export const runOf = (given: RunGiven = {}): RunAndSuites["run"] =>
  checkRunSchema.parse({
    id: checkRunIdSchema.parse(randomUUID()),
    who: "cl-rv1",
    command: "check",
    purpose: null,
    workspace: "dalbo-mono-repo",
    folder: "/repo",
    branch: null,
    commit: null,
    uncommitted: null,
    format: 1,
    pid: 400,
    since: AT,
    endedAt: null,
    exitCode: null,
    ...given,
  });

/** A suite that waits: it could use 13, and starts with 4 at the least. */
export const suiteOf = (run: Pick<RunAndSuites["run"], "id">, given: SuiteGiven = {}): Suite =>
  suiteSchema.parse({
    id: suiteIdSchema.parse(randomUUID()),
    run: run.id,
    package: "dalbo",
    tests: "unit",
    most: 13,
    least: 4,
    typed: 0,
    watching: 0,
    workspaceMost: null,
    asked: 1,
    usualSeconds: null,
    pid: 412,
    askedAt: AT,
    startedAt: null,
    had: null,
    done: 0,
    of: 0,
    progressAt: null,
    endedAt: null,
    ended: null,
    ...given,
  });

/** `run` with one suite, which has the workers numbered. */
export const having = (
  run: RunAndSuites["run"],
  numbers: readonly TakenWorker["worker"][],
  given: SuiteGiven = {},
): RunAndSuites => {
  const suite = suiteOf(run, { startedAt: AT_START, had: numbers.length, ...given });
  const workers = numbers.map((worker) =>
    takenWorkerSchema.parse({ worker, suite: suite.id, doing: null, doingSince: null }),
  );
  return { run, suites: [{ suite, workers }] };
};

/** The numbers from 1 to `most`. */
export const upTo = (most: TakenWorker["worker"]): readonly TakenWorker["worker"][] =>
  Array.from({ length: most }, (_, at) => at + 1);
