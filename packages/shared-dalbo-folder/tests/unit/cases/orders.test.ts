import { describe, expect, it } from "vitest";
import { workersFor } from "#src/decide/workersFor.ts";
import type { WorkersForWithHeaviest } from "#src/heaviest.contract.ts";
import { suiteSchema } from "#src/sharedRecord.contract.ts";
import { decided, numbers } from "#tests/helpers/cases/onTheComputer.ts";
import { LIMIT, orderRun, startsAmidShortOnes } from "#tests/helpers/cases/orders.ts";

/** cl-rp1's cases 9, 10 and 12 of slice-031h2: thousands of made-up orders, and three faults that they catch. */

const UNIT = suiteSchema.shape.tests.parse("unit");
const ORDERS = numbers(1, 2000);
const faultsOf = (decide: WorkersForWithHeaviest, orders: typeof ORDERS) =>
  orders.flatMap((order) => orderRun(decide, order).faults.map((each) => ({ ...each, order })));

/** Each part a test of its own, so on a busy computer none is long and each says it's done. */
const PARTS = numbers(0, 9);
const partOf = (part: (typeof PARTS)[number]) =>
  ORDERS.slice((part * ORDERS.length) / PARTS.length, ((part + 1) * ORDERS.length) / PARTS.length);

/** An order as `workersFor` has it run, kept, since both of its cases look at the same ones. */
const kept = new Map<(typeof ORDERS)[number], ReturnType<typeof orderRun>>();
const ranOf = (order: (typeof ORDERS)[number]) => {
  const ran = kept.get(order) ?? orderRun(workersFor, order);
  kept.set(order, ran);
  return ran;
};

/** The rows as they'd be read by a decision that doesn't look at one thing of them. */
const queueUnread: WorkersForWithHeaviest = (suite, running, _queue, limits) =>
  workersFor(suite, running, [], limits);
const openUnread: WorkersForWithHeaviest = (suite, running, queue, limits) =>
  workersFor(
    suite,
    running.map(({ run, suites }) => ({
      run,
      suites: suites.map((each) => ({ ...each, suite: { ...each.suite, watching: 0 } })),
    })),
    queue,
    limits,
  );
const ownLimitUnread: WorkersForWithHeaviest = (suite, running, queue, limits) =>
  workersFor({ ...suite, workspaceMost: null }, running, queue, limits);

const heaviestUnread: WorkersForWithHeaviest = (suite, running, queue, limits) =>
  workersFor(
    suite,
    running.map(({ run, suites }) => ({
      run,
      suites: suites.map(({ workers, suite: its }) => ({
        workers,
        suite: { ...its, usualSeconds: null, tests: UNIT },
      })),
    })),
    queue,
    limits,
  );
/** One project says that the heaviest are far heavier, and the rest go by the computer's. */
const byItsOwnSetting: WorkersForWithHeaviest = (suite, running, queue, limits) =>
  workersFor(suite, running, queue, {
    ...limits,
    heaviestFromSeconds: limits.workspace === "site" ? 9000 : limits.heaviestFromSeconds,
  });

describe("9 and 10: made-up orders", () => {
  it("are in parts that leave none out", () => {
    // Act, Assert
    expect(PARTS.flatMap((part) => partOf(part))).toEqual(ORDERS);
  });

  it.each(PARTS)(
    "never pass a limit or give one out twice, and leave nobody waiting: part %i",
    (part) => {
      // Arrange
      const orders = partOf(part);

      // Act
      const faults = orders.flatMap((order) =>
        ranOf(order).faults.map((each) => ({ ...each, order })),
      );

      // Assert
      expect(faults).toEqual([]);
    },
  );

  it("have some refused and some left open, so both are really tried", () => {
    // Arrange
    const ran = ORDERS.map((order) => ranOf(order));

    // Act
    const [refused, open] = [
      ran.filter((each) => each.refused.length > 0),
      ran.filter(({ there }) => there.length > 0),
    ];

    // Assert
    expect(refused.length).toBeGreaterThan(100);
    expect(open.length).toBeGreaterThan(100);
  });
});

describe("10: nobody is passed over for good", () => {
  it("let one that needs all of them start, though a short one asks at every step", () => {
    // Arrange
    const needs = LIMIT;

    // Act
    const started = startsAmidShortOnes(workersFor, needs);

    // Assert
    expect(started).not.toBeNull();
  });

  it("have all of them free once everyone has ended", () => {
    // Arrange
    const mine = { asked: 99, least: LIMIT, most: LIMIT, typed: true };

    // Act
    const got = decided(workersFor, mine, []);

    // Assert
    expect(got).toHaveLength(LIMIT);
  });
});

describe("12: a fault in the decision, one at a time", () => {
  it("is caught where the queue isn't looked at: the one that needs many never starts", () => {
    // Arrange
    const broken = queueUnread;

    // Act
    const started = startsAmidShortOnes(broken, LIMIT);

    // Assert
    expect(started).toBeNull();
  });

  it.each([
    ["a run left open isn't taken out of the limit", openUnread, "stuck"],
    ["a project's own limit isn't counted", ownLimitUnread, "own"],
    ["26 of slice-031h1: what the heaviest have isn't added up", heaviestUnread, "heaviest"],
    ["26: who's one of them goes by the asker's own setting", byItsOwnSetting, "heaviest"],
  ])("is caught where %s", (_what, broken, said) => {
    // Arrange
    const orders = ORDERS.slice(0, 300);

    // Act
    const faults = faultsOf(broken, orders);

    // Assert
    expect(faults.map(({ what }) => what)).toContain(said);
  });
});
