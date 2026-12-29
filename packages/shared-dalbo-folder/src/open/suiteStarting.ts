import { workersFor } from "#src/decide/workersFor.ts";
import type { Workers } from "#src/machine.contract.ts";
import { holdsBackLine } from "#src/say/holdsBack.ts";
import { overTheMostLine, refusedLine } from "#src/say/refused.ts";
import type {
  RecordChanges,
  RecordNow,
  SharedFolderNeeds,
  SuiteStarting,
} from "#src/sharedDalboFolder.contract.ts";
import {
  type CheckRun,
  checkRunSchema,
  RECORD_FORMAT,
  type RunAndSuites,
  type Suite,
  type SuiteId,
  suiteSchema,
} from "#src/sharedRecord.contract.ts";
import { askingAt } from "./askingAt.ts";
import { tried } from "./changed.ts";
import { type Watch, watching } from "./watching.ts";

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

const runByItself = (needs: SharedFolderNeeds, { workspace }: SuiteStarting): CheckRun => ({
  ...needs.from(),
  id: needs.newId.run(),
  command: BY_ITSELF,
  purpose: null,
  workspace,
  format: RECORD_FORMAT,
  pid: needs.pid(),
  since: needs.now(),
  endedAt: null,
  exitCode: null,
});

const asked = (
  needs: SharedFolderNeeds,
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

/** The suite that's asking: what for, by what name, and how long it's been. */
interface Asker {
  readonly asks: SuiteStarting;
  readonly id: SuiteId;
  readonly watch: Pick<Watch, "looks">;
}
interface Placed {
  readonly suite: Suite;
  /** What of it isn't in the record yet. */
  readonly made: Pick<RecordChanges, "run" | "suite" | "needs">;
}
interface TriedOnce {
  readonly changes: Partial<RecordChanges>;
  readonly answer: Tried;
}

/** Its row, as it is, or as it's to be written with this change, its run's with it where it's by itself. */
const placed = (
  needs: SharedFolderNeeds,
  { asks, id }: Asker,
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

/** Its row with what it needs now, which those behind it keep for it (slice-031h4, Design 3); written where that's changed. */
const needing = ({ suite, made }: Placed, least: Workers): Placed => {
  if (suite.least === least) return { suite, made };
  const its = { ...suite, least };
  const how = made.suite === undefined ? { needs: { id: its.id, least } } : { suite: its };
  return { suite: its, made: { ...made, ...how } };
};

/** One that could never start is ended as it's put in the record, and its run with it where that's its own. */
const refusedAt = ({ suite, made }: Placed, line: ReturnType<typeof refusedLine>): TriedOnce => {
  const over = [suite.id, ...(made.run === undefined ? [] : [made.run.id])];
  const ended = over.map((each) => ({ id: each, how: REFUSED, exitCode: null }));
  return { changes: { ...made, ended }, answer: { is: "refused", line } };
};

const startedWith = (
  needs: SharedFolderNeeds,
  { suite, made }: Placed,
  got: readonly Workers[],
): TriedOnce => {
  const started = { ...suite, startedAt: needs.now(), had: got.length };
  const workers = got.map((worker) => ({ worker, suite: suite.id, doing: null, doingSince: null }));
  return {
    changes: { ...made, suite: started, workers },
    answer: { is: "started", started: { suite: started, workers: got } },
  };
};

/** One try: its row made if it isn't there, what's gone tidied away, and its workers, a wait, or a refusal. */
const triedAt = (needs: SharedFolderNeeds, asker: Asker, now: RecordNow): TriedOnce => {
  const { asks, watch } = asker;
  const { running } = now;
  const its = placed(needs, asker, now);
  const { most, need, inAll, typedOver } = askingAt(needs, asks, watch);
  const limits = { inAll, workspace: asks.workspace };
  const before = { running, queue: aheadOf(its.suite, running) };
  const got = workersFor({ ...its.suite, most, least: need }, before, limits);
  if (got === "never") {
    return refusedAt(its, refusedLine({ ...its.suite, least: asks.least }, running, limits));
  }
  if (typedOver !== null) return refusedAt(its, overTheMostLine(asks, inAll, typedOver));
  const { suite, made } = needing(its, need);
  return got === "wait"
    ? { changes: made, answer: { is: got, line: holdsBackLine(suite, running) } }
    : startedWith(needs, { suite, made }, got);
};

/** Who holds it back, said the once: at its first try, or not at all. */
const heldBackSaid = ({ say }: SharedFolderNeeds) => {
  const said = new Set<"holds back">();
  return (line: ReturnType<typeof holdsBackLine>) => {
    if (line !== null && !said.has("holds back")) say.line(line);
    said.add("holds back");
  };
};

/** Once a minute, how many it needs by now, and who has them. */
const sayEachMinute = (needs: SharedFolderNeeds, { asks, watch }: Asker): void => {
  if (watch.looks() % LOOKS_A_MINUTE !== 0) return;
  const { need } = askingAt(needs, asks, watch);
  needs.say.line(needs.say.waiting(need, needs.record.running()));
};

/** Waited for in turn, however long: each look says who it waits for once a minute. */
export const suiteStarted = (needs: SharedFolderNeeds, asks: SuiteStarting): Started => {
  const id = needs.newId.suite();
  needs.life.hold(id);
  needs.life.clearDead();
  const watch = watching(needs, id);
  const asker = { asks, id, watch };
  const sayHeldBack = heldBackSaid(needs);
  for (;;) {
    const once = tried(needs, watch, (now) => triedAt(needs, asker, now));
    if (once.is === "done") {
      const { answer } = once;
      if (answer.is === "refused") throw new Error(answer.line);
      if (answer.is === "started") return answer.started;
      sayHeldBack(answer.line);
    }
    watch.look();
    sayEachMinute(needs, asker);
  }
};
