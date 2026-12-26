import { RECORD_FORMAT_WITH_USUAL_TIMES } from "#src/heaviest.contract.ts";
import { workersFor } from "#src/decide/workersFor.ts";
import { heaviestLimits } from "#src/decide/heaviest.ts";
import { workersInAllOf } from "#src/decide/workersInAll.ts";
import type { Workers } from "#src/machine.contract.ts";
import { holdsBackLine } from "#src/say/holdsBack.ts";
import { refusedLine } from "#src/say/refused.ts";
import type { RecordChanges, RecordNow, SuiteStarting } from "#src/sharedDalboFolder.contract.ts";
import {
  type CheckRun,
  checkRunSchema,
  type RunAndSuites,
  type Suite,
  type SuiteId,
  suiteSchema,
} from "#src/sharedRecord.contract.ts";
import { tried } from "./changed.ts";
import type { FolderNeeds } from "./needs.ts";
import { LOOK_MS, type Watch, watching } from "./watching.ts";

/** A suite that starts: it's in the queue at once, and has its workers when it's told how many (slice-031h2, Design 2). */

const LOOKS_A_MINUTE = 60;
const REFUSED = suiteSchema.shape.ended.unwrap().parse("refused");
const BY_ITSELF = checkRunSchema.shape.command.parse("vitest");

/** What this process's suite has, once it has it. */
export interface Started {
  readonly suite: Suite;
  readonly workers: readonly Workers[];
}
type Tried =
  | { readonly is: "started"; readonly started: Started }
  | { readonly is: "wait"; readonly line: ReturnType<typeof holdsBackLine> }
  | { readonly is: "refused"; readonly line: ReturnType<typeof refusedLine> };

const runByItself = (needs: FolderNeeds, { workspace }: SuiteStarting): CheckRun => ({
  ...needs.from(),
  id: needs.newId.run(),
  command: BY_ITSELF,
  purpose: null,
  workspace,
  format: RECORD_FORMAT_WITH_USUAL_TIMES,
  pid: needs.pid(),
  since: needs.now(),
  endedAt: null,
  exitCode: null,
});

const asked = (
  needs: FolderNeeds,
  { patienceMs: _patience, workspace: _workspace, ...asks }: SuiteStarting,
  of: Pick<Suite, "id" | "run" | "asked">,
): Suite => ({
  ...asks,
  ...of,
  pid: needs.pid(),
  askedAt: needs.now(),
  startedAt: null,
  had: null,
  done: 0,
  of: 0,
  progressAt: null,
  endedAt: null,
  ended: null,
});

/** Those waiting that asked before it, first to last. */
const aheadOf = (suite: Suite, running: readonly RunAndSuites[]) =>
  running
    .flatMap(({ suites }) => suites.map((each) => each.suite))
    .filter((each) => each.startedAt === null && each.asked < suite.asked)
    .toSorted((one, other) => one.asked - other.asked);

interface Placed {
  readonly suite: Suite;
  /** What of it isn't in the record yet. */
  readonly made: Pick<RecordChanges, "run" | "suite">;
}

/** Its row, as it is, or as it's to be written with this change, its run's with it where it's by itself. */
const placed = (
  needs: FolderNeeds,
  asks: SuiteStarting,
  id: SuiteId,
  { running, change }: RecordNow,
): Placed => {
  const suites = running.flatMap((run) => run.suites.map(({ suite }) => suite));
  const its = suites.find((suite) => suite.id === id);
  if (its !== undefined) return { suite: its, made: {} };
  const joined = running.find(({ run }) => run.id === asks.run);
  const run = joined?.run ?? runByItself(needs, asks);
  const suite = asked(needs, asks, { id, run: run.id, asked: change + 1 });
  return { suite, made: joined === undefined ? { run, suite } : { suite } };
};

/** One try: its row made if it isn't there, what's gone tidied away, and its workers, a wait, or a refusal. */
const triedAt = (
  needs: FolderNeeds,
  asks: SuiteStarting,
  id: SuiteId,
  watch: Pick<Watch, "looks">,
  now: RecordNow,
): { readonly changes: Partial<RecordChanges>; readonly answer: Tried } => {
  const left = now.running;
  const { suite, made } = placed(needs, asks, id, now);
  const settings = needs.settings();
  const limits = {
    inAll: workersInAllOf(settings, needs.cores()),
    workspace: asks.workspace,
    ...heaviestLimits(settings.pool),
  };
  const patient = watch.looks() * LOOK_MS < asks.patienceMs;
  const got = workersFor({ ...suite, patient }, left, aheadOf(suite, left), limits);
  if (got === "wait") {
    return { changes: made, answer: { is: got, line: holdsBackLine(suite, limits) } };
  }
  if (got === "never") {
    const over = [suite.id, ...(made.run === undefined ? [] : [made.run.id])];
    const refused = over.map((each) => ({ id: each, how: REFUSED, exitCode: null }));
    return {
      changes: { ...made, ended: refused },
      answer: { is: "refused", line: refusedLine(suite, left, limits) },
    };
  }
  const started = { ...suite, startedAt: needs.now(), had: got.length };
  const workers = got.map((worker) => ({ worker, suite: id, doing: null, doingSince: null }));
  return {
    changes: { ...made, suite: started, workers },
    answer: { is: "started", started: { suite: started, workers: got } },
  };
};

/** Waited for in turn, however long: each look says who it waits for once a minute. */
export const suiteStarted = (needs: FolderNeeds, asks: SuiteStarting): Started => {
  const id = needs.newId.suite();
  needs.life.hold(id);
  needs.life.clearDead();
  const watch = watching(needs, id);
  const said = new Set<"holds back">();
  for (;;) {
    const once = tried(needs, watch, (now) => triedAt(needs, asks, id, watch, now));
    if (once.is === "done") {
      const { answer } = once;
      if (answer.is === "refused") throw new Error(answer.line);
      if (answer.is === "started") return answer.started;
      if (answer.line !== null && !said.has("holds back")) needs.say.line(answer.line);
      said.add("holds back");
    }
    watch.look();
    if (watch.looks() % LOOKS_A_MINUTE === 0) {
      needs.say.line(needs.say.waiting(asks.least, needs.record.running()));
    }
  }
};
