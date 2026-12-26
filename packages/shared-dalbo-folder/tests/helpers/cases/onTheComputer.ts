import type { z } from "zod";
import { heaviestLimits } from "#src/decide/heaviest.ts";
import { poolWorkspaceSchema, workersSchema } from "#src/machine.contract.ts";
import {
  checkRunSchema,
  type RunAndSuites,
  type Suite,
  suiteSchema,
  takenWorkerSchema,
} from "#src/sharedRecord.contract.ts";
import type { WorkersForWithHeaviest } from "#src/heaviest.contract.ts";

/** What's on the computer, written shortly for cl-rp1's cases of the decision (slice-031h2), from the contract alone. */

type Many = z.input<typeof workersSchema>;
type Place = z.input<typeof suiteSchema>["asked"];
type Numbers = z.input<typeof takenWorkerSchema>["worker"];

/** A suite, by its place in the queue, which is its id too. */
export interface Asking {
  readonly asked: Place;
  readonly least: Many;
  readonly most: Many;
  readonly typed?: boolean;
  readonly watching?: boolean;
  /** How long its tests usually take, and their kind: unknown, and `unit`, unless said. */
  readonly usually?: z.input<typeof suiteSchema>["usualSeconds"];
  readonly tests?: z.input<typeof suiteSchema>["tests"];
  /** Still waiting for its most. */
  readonly patient?: boolean;
  readonly workspace?: z.input<typeof poolWorkspaceSchema>;
  readonly workspaceMost?: Many | null;
  /** The numbers of the workers it has; none, and it waits. */
  readonly has?: readonly Numbers[];
  readonly format?: z.input<typeof checkRunSchema>["format"];
}

const AT = "2026-12-24T21:00:00.000Z";
const HOME = "dalbo-mono-repo";
/** An id of its own for each place, a run's told from a suite's by its first part. */
const idOf = (first: "a" | "b", asked: Place) =>
  `${first.repeat(8)}-0000-4000-8000-${String(asked).padStart(12, "0")}`;

export const suiteOf = ({ asked, least, most, has = [], ...rest }: Asking): Suite =>
  suiteSchema.parse({
    id: idOf("b", asked),
    run: idOf("a", asked),
    package: "dalbo",
    tests: rest.tests ?? "unit",
    most,
    least,
    typed: rest.typed === true ? 1 : 0,
    watching: rest.watching === true ? 1 : 0,
    workspaceMost: rest.workspaceMost ?? null,
    asked,
    usualSeconds: rest.usually ?? null,
    pid: asked,
    askedAt: AT,
    startedAt: has.length === 0 ? null : AT,
    had: has.length === 0 ? null : has.length,
    done: 0,
    of: 0,
    progressAt: null,
    endedAt: null,
    ended: null,
  });

export const runOf = (asking: Asking): RunAndSuites => ({
  run: checkRunSchema.parse({
    id: idOf("a", asking.asked),
    who: null,
    command: "vitest",
    purpose: null,
    workspace: asking.workspace ?? HOME,
    folder: "/w/dalbo",
    branch: null,
    commit: null,
    uncommitted: null,
    format: asking.format ?? 1,
    pid: asking.asked,
    since: AT,
    endedAt: null,
    exitCode: null,
  }),
  suites: [
    {
      suite: suiteOf(asking),
      workers: (asking.has ?? []).map((worker) =>
        takenWorkerSchema.parse({
          worker,
          suite: idOf("b", asking.asked),
          doing: null,
          doingSince: null,
        }),
      ),
    },
  ],
});

/** The numbers from one to another, both of them in it. */
export const numbers = (from: Numbers, to: Numbers): readonly Numbers[] =>
  Array.from({ length: to - from + 1 }, (_, at) => from + at);

/** The decision, for one of them, where the rest are there: those with no workers that asked before it are the queue. */
export const decided = (
  decide: WorkersForWithHeaviest,
  mine: Asking,
  others: readonly Asking[],
  inAll: Many = 13,
  keptFromHeaviest: ReturnType<typeof heaviestLimits>["keptFromHeaviest"] = 4,
): ReturnType<WorkersForWithHeaviest> =>
  decide(
    { ...suiteOf(mine), patient: mine.patient === true },
    others.map((each) => runOf(each)),
    others
      .filter(({ asked, has = [] }) => asked < mine.asked && has.length === 0)
      .toSorted((one, other) => one.asked - other.asked)
      .map((each) => suiteOf(each)),
    {
      inAll: workersSchema.parse(inAll),
      workspace: poolWorkspaceSchema.parse(mine.workspace ?? HOME),
      ...heaviestLimits({ coresPercent: 95, keptFromHeaviest }),
    },
  );
