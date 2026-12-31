import { type SuiteStarting, type Workers, workersSchema } from "dalbo-shared-dalbo-folder";
import type { Random } from "dalbo-vitest-preset";
import type { WaitedSoFar } from "#src/decide/askingNow.contract.ts";
import { askingNow } from "#src/decide/askingNow.ts";
import { workersFor } from "#src/decide/workersFor.ts";
import type { RunAndSuites, Suite } from "#src/sharedRecord.contract.ts";
import { asking } from "#tests/helpers/asking.ts";
import { runOf, suiteOf } from "#shared-test/rows.ts";

/**
 * Suites of an older dalbo, which ask for all they want till their patience is over and then for their least, and of this one, which come to
 * need fewer, in one queue (slice-031h4). A step is half a minute, and each that waits looks at each.
 */

const RUN = runOf({});
const IN_ALL = workersSchema.parse(13);
const MOST = workersSchema.parse(9);
const STEP_MS: WaitedSoFar["waitedMs"] = 30_000;
type Step = Suite["asked"];

interface There {
  readonly age: "older" | "newer";
  readonly asks: SuiteStarting;
  readonly suite: Suite;
  readonly workers: readonly Workers[];
}
const waits = ({ workers }: There) => workers.length === 0;
/** What can't be: over the limit, or a suite started on what one ahead of it needs. */
interface Wrong {
  readonly what: "over" | "on another's";
  readonly at: Step;
}
const wrongAt = (what: Wrong["what"], at: Step, so: boolean): readonly Wrong[] =>
  so ? [{ what, at }] : [];
export interface Queue {
  readonly there: readonly There[];
  readonly started: Readonly<Record<There["age"], Step>>;
  readonly wrong: readonly Wrong[];
}
export const NOBODY: Queue = { there: [], started: { older: 0, newer: 0 }, wrong: [] };

/** Those where more than a couple of each age started. */
export const withBoth = (queues: readonly Queue[]): readonly Queue[] =>
  queues.filter(({ started }) => Math.min(started.older, started.newer) > 2);
/** Those still waiting. */
export const leftIn = (queues: readonly Queue[]): readonly There[] =>
  queues.flatMap(({ there }) => there.filter((each) => waits(each)));

const KINDS: readonly Partial<SuiteStarting>[] = [
  { most: 13, least: 4, patienceMs: 1_096_200 },
  { most: 13, least: 4, patienceMs: 100_000 },
  { most: 13, least: 4 },
  { most: 3, least: 1 },
  { most: 6, least: 6, typed: 1 },
];

const usedIn = (there: readonly There[]) => there.flatMap(({ workers }) => workers);

/** What it takes at the most, what it starts with, and what its row says it needs, each by its own dalbo's rule. */
const askedBy = ({ age, asks, suite }: There, at: Step) => {
  const waited = { waitedMs: (at - suite.asked) * STEP_MS, patienceMs: asks.patienceMs };
  if (age === "newer") {
    const { most, need } = askingNow(asks, waited, MOST);
    return { most, need, row: need };
  }
  const need = waited.waitedMs < waited.patienceMs ? asks.most : asks.least;
  return { most: asks.most, need, row: asks.least };
};

const runningIn = (there: readonly There[]): readonly RunAndSuites[] => [
  {
    run: RUN,
    suites: there.map(({ suite, workers }) => ({
      suite,
      workers: workers.map((worker) => ({
        worker,
        suite: suite.id,
        doing: null,
        doingSince: null,
      })),
    })),
  },
];

const thereWith = ({ there }: Queue, one: There) =>
  there.map((each) => (each.suite.id === one.suite.id ? one : each));
/** It starts, with what's wrong with that. */
const startedAs = (now: Queue, its: There, ahead: readonly There[], at: Step): Queue => {
  const there = thereWith(now, its);
  const kept = ahead.reduce((sum, { suite }) => sum + suite.least, 0);
  const used = usedIn(there);
  const over = new Set(used).size < used.length || used.length > IN_ALL;
  const wrong = [
    ...wrongAt("over", at, over),
    ...wrongAt("on another's", at, used.length + kept > IN_ALL),
  ];
  return {
    there,
    started: { ...now.started, [its.age]: now.started[its.age] + 1 },
    wrong: [...now.wrong, ...wrong],
  };
};

/** One that waits looks: its row written, and its workers taken where it starts. */
const looked = (now: Queue, id: Suite["id"], at: Step): Queue => {
  const mine = now.there.find(({ suite }) => suite.id === id);
  if (mine === undefined) return now;
  const { most, need, row } = askedBy(mine, at);
  const its = { ...mine, suite: { ...mine.suite, least: row } };
  const ahead = now.there.filter((each) => waits(each) && each.suite.asked < mine.suite.asked);
  const got = workersFor(
    { ...its.suite, most, least: need },
    { running: runningIn(now.there), queue: ahead.map(({ suite }) => suite) },
    { inAll: IN_ALL, workspace: RUN.workspace },
  );
  if (got === "wait" || got === "never") return { ...now, there: thereWith(now, its) };
  return startedAs(now, { ...its, workers: got }, ahead, at);
};

/** One that's going ends, by chance, or one more asks, of either age. */
const changed = (random: Random, now: Queue, at: Step, asksOn: boolean): Queue => {
  const going = now.there.filter((each) => !waits(each));
  const ends = going[random.below(going.length + (asksOn ? 2 : 0))];
  if (ends !== undefined) return { ...now, there: now.there.filter((each) => each !== ends) };
  if (!asksOn) return now;
  const asks = asking(KINDS[random.below(KINDS.length)] ?? {});
  const { most, least, typed } = asks;
  const age = random.below(2) === 0 ? "older" : "newer";
  const suite = suiteOf(RUN, { most, least, typed, asked: at });
  return { ...now, there: [...now.there, { age, asks, suite, workers: [] }] };
};

/** `steps` of asking and ending, then as many of ending alone; at each, all that wait look, by chance the first or the last to ask first. */
export const queuePlayed = (random: Random, steps: Step): Queue =>
  Array.from({ length: steps * 2 }, (_, at) => at + 1).reduce((was, at) => {
    const now = changed(random, was, at, at <= steps);
    const waiting = now.there.filter((each) => waits(each)).map(({ suite }) => suite.id);
    const inTurn = random.below(2) === 0 ? waiting : waiting.toReversed();
    return inTurn.reduce((so, id) => looked(so, id, at), now);
  }, NOBODY);
