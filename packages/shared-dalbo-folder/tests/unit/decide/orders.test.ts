import { generated, type Random } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { workersFor } from "#src/decide/workersFor.ts";
import { poolWorkspaceSchema, type Workers } from "#src/machine.contract.ts";
import type { WorkersFor } from "#src/sharedDalboFolder.contract.ts";
import type { RunAndSuites, Suite } from "#src/sharedRecord.contract.ts";
import { runOf, suiteOf } from "#shared-test/rows.ts";

/**
 * Made-up orders of suites starting and ending (slice-031h2, cl-rp1's cases 9 to 12), over the decision alone: short ones,
 * heavy ones, typed numbers, two projects, one with a limit of its own, and runs left open for good. After every step neither
 * limit is passed. In the end each suite that asked has started, or was refused.
 */

const LIMIT = 13;
const RUNS = ["dalbo-mono-repo", "bfg-mono-repo"].map((name) =>
  runOf({ workspace: poolWorkspaceSchema.parse(name) }),
);
/** The first project has none of its own; the second has this many. */
const ITS_MOST = [null, 8];

/** A suite as an order has it: which project's, and the workers it has, none while it waits. */
interface Placed {
  readonly project: Workers;
  readonly suite: Suite;
  readonly workers: readonly Workers[];
}
interface Order {
  readonly placed: readonly Placed[];
  readonly refused: Workers;
  /** What's been passed, said as it's seen. */
  readonly over: readonly Placed[];
}
/** Steps in an order, and orders tried. */
const STEPS = 40;
const ORDERS = 400;
const EMPTY: Order = { placed: [], refused: 0, over: [] };

const KINDS: readonly Partial<Suite>[] = [
  { most: 1, least: 1 },
  { most: 3, least: 1 },
  { most: 13, least: 4 },
  { most: 13, least: 4 },
  { most: 6, least: 6, typed: 1 },
  { most: 13, least: 13, typed: 1 },
];
const OPEN: Partial<Suite> = { most: 1, least: 1, watching: 1 };

const runningIn = (placed: readonly Placed[]): readonly RunAndSuites[] =>
  RUNS.map((run, at) => ({
    run,
    suites: placed
      .filter(({ project }) => project === at)
      .map(({ suite, workers }) => ({
        suite,
        workers: workers.map((worker) => ({
          worker,
          suite: suite.id,
          doing: null,
          doingSince: null,
        })),
      })),
  }));

/** `now` once `each` has looked: as it was where that has its workers, or has to wait. */
const lookedBy = (now: Order, each: Placed, decide: WorkersFor): Order => {
  if (each.workers.length > 0) return now;
  const queue = now.placed.filter(
    ({ suite, workers }) => workers.length === 0 && suite.asked < each.suite.asked,
  );
  const got = decide(
    each.suite,
    { running: runningIn(now.placed), queue: queue.map(({ suite }) => suite) },
    { inAll: LIMIT, workspace: runOf(RUNS[each.project] ?? {}).workspace },
  );
  if (got === "wait") return now;
  const others = now.placed.filter((one) => one !== each);
  if (got === "never") return { ...now, placed: others, refused: now.refused + 1 };
  return { ...now, placed: [...others, { ...each, workers: got }] };
};

/** Each that waits looks once, the one that asked last first, so its turn is the rule's doing and not the order's. */
const looked = (order: Order, decide: WorkersFor): Order =>
  order.placed.toReversed().reduce((now, each) => lookedBy(now, each, decide), order);

/** `order` with what's over a limit in it added to what was. */
const judged = (order: Order): Order => {
  const numbers = order.placed.flatMap(({ workers }) => workers);
  const twice = new Set(numbers).size < numbers.length;
  const its = order.placed.filter(({ project }) => project === 1);
  const over = twice || numbers.length > LIMIT || its.flatMap(({ workers }) => workers).length > 8;
  return over ? { ...order, over: order.placed } : order;
};

/** Those that will end: all that have workers, but a run left open. */
const going = ({ placed }: Order) =>
  placed.filter(({ suite, workers }) => workers.length > 0 && suite.watching === 0);

/** One of `these`, by chance. */
const oneOf = <One>(random: Random, these: readonly One[]): readonly One[] => {
  const at = random.below(these.length);
  return these.slice(at, at + 1);
};

/** One suite more, or more of them at once, or one that has ended or been killed: a step of an order. */
const stepped = (random: Random, order: Order, asked: Workers): Order => {
  if (random.below(5) < 2) {
    const ending = oneOf(random, going(order));
    return { ...order, placed: order.placed.filter((each) => !ending.includes(each)) };
  }
  const project = random.below(RUNS.length);
  const given = random.below(25) === 0 ? [OPEN] : oneOf(random, KINDS);
  const added = given.map((kind) => ({
    project,
    workers: [],
    suite: suiteOf(runOf(RUNS[project] ?? {}), {
      ...kind,
      workspaceMost: ITS_MOST[project] ?? null,
      asked,
    }),
  }));
  return { ...order, placed: [...order.placed, ...added] };
};

/** An order of `STEPS`, then no more asking, and each that's going ended in turn, till nobody waits or nothing more happens. */
const played = (random: Random, decide: WorkersFor): Order => {
  const after = Array.from({ length: STEPS }, (_, at) => at + 1).reduce(
    (order, asked) => judged(looked(stepped(random, order, asked), decide)),
    EMPTY,
  );
  return Array.from({ length: STEPS }).reduce<Order>((order) => {
    const ending = oneOf(random, going(order));
    const placed = order.placed.filter((each) => !ending.includes(each));
    return judged(looked({ ...order, placed }, decide));
  }, after);
};

const waitingIn = ({ placed }: Order) => placed.filter(({ workers }) => workers.length === 0);

/** What's wrong with `ORDERS` of them: how many went over, and in how many somebody was left waiting. */
const wrongWith = (decide: WorkersFor) => {
  const ended: Order[] = [];
  generated(ORDERS, (random) => {
    ended.push(played(random, decide));
  });
  return {
    over: ended.filter(({ over }) => over.length > 0).length,
    stuck: ended.filter((order) => waitingIn(order).length > 0).length,
  };
};

describe("made-up orders of suites", () => {
  it("never go over a limit, and leave nobody waiting", () => {
    // Arrange
    const decide = workersFor;

    // Act
    const wrong = wrongWith(decide);

    // Assert
    expect(wrong).toStrictEqual({ over: 0, stuck: 0 });
  });
});
