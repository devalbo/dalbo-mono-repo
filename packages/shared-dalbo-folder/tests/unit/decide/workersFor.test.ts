import { describe, expect, it } from "vitest";
import { workersFor } from "#src/decide/workersFor.ts";
import { poolWorkspaceSchema, type Workers } from "#src/machine.contract.ts";
import type { RunAndSuites, Suite } from "#src/sharedRecord.contract.ts";
import { having, runOf, suiteOf, upTo } from "#shared-test/rows.ts";

/** Who starts, and with how many (slice-031h2, Design 6): cl-rp1's cases 1 to 8. The limit is 13 where none is said. */

const HERE = runOf({});
const THERE = runOf({ workspace: poolWorkspaceSchema.parse("bfg-mono-repo") });
const limitsOf = (inAll: Workers) => ({ inAll, workspace: HERE.workspace });
const LIMITS = limitsOf(13);

/** One suite here that has the first `many` workers. */
const taken = (many: Workers, given: Partial<Suite>): RunAndSuites =>
  having(HERE, upTo(many), given);
const asks = (given: Partial<Suite>) => suiteOf(HERE, given);
/** A suite of the other project's, waiting, as the record has it. */
const waitingThere = (given: Partial<Suite>) => {
  const suite = suiteOf(THERE, given);
  return { suite, row: { run: THERE, suites: [{ suite, workers: [] }] } };
};

describe("workers, with nobody waiting", () => {
  it("are all there are, each once", () => {
    // Arrange
    const suite = asks({});

    // Act
    const got = workersFor(suite, { running: [], queue: [] }, LIMITS);

    // Assert
    expect(got).toStrictEqual(upTo(13));
  });

  it.each<readonly [Workers, ReturnType<typeof workersFor>]>([
    [9, [10, 11, 12, 13]],
    [10, "wait"],
    [13, "wait"],
  ])("with %i taken, are the rest where that's its least: %j", (many, expected) => {
    // Arrange
    const suite = asks({});

    // Act
    const got = workersFor(suite, { running: [taken(many, {})], queue: [] }, LIMITS);

    // Assert
    expect(got).toStrictEqual(expected);
  });

  it("are the numbers that are free, whichever they are", () => {
    // Arrange
    const running = [having(HERE, [2, 4], {})];

    // Act
    const got = workersFor(asks({ most: 3, least: 1 }), { running, queue: [] }, LIMITS);

    // Assert
    expect(got).toStrictEqual([1, 3, 5]);
  });
});

describe("workers, typed or by a limit that's come down", () => {
  it.each<readonly [Workers, ReturnType<typeof workersFor>]>([
    [4, [5, 6, 7, 8, 9, 10]],
    [8, "wait"],
  ])("typed as 6, are 6 or none, with %i taken: %j", (many, expected) => {
    // Arrange
    const suite = asks({ most: 6, least: 6, typed: 1 });

    // Act
    const got = workersFor(suite, { running: [taken(many, {})], queue: [] }, LIMITS);

    // Assert
    expect(got).toStrictEqual(expected);
  });

  it("are still to be had where the limit has come down under what's taken", () => {
    // Arrange
    const running = [having(HERE, [10, 11], {})];

    // Act
    const got = workersFor(asks({ least: 1 }), { running, queue: [] }, limitsOf(4));

    // Assert
    expect(got).toStrictEqual([1, 2]);
  });
});

describe("workers, with others ahead", () => {
  it.each<readonly [Workers, Workers, ReturnType<typeof workersFor>]>([
    [8, 1, [9]],
    [9, 1, "wait"],
    [7, 13, [8, 9]],
  ])(
    "with %i taken and one ahead that starts with 4, one that could use %i: %j",
    (many, most, expected) => {
      // Arrange
      const suite = asks({ most, least: 1 });

      // Act
      const got = workersFor(suite, { running: [taken(many, {})], queue: [asks({})] }, LIMITS);

      // Assert
      expect(got).toStrictEqual(expected);
    },
  );

  it("aren't kept from it by one ahead that could never start", () => {
    // Arrange
    const never = asks({ most: 13, least: 13, typed: 1 });
    const running = [having(HERE, [1], { watching: 1 })];

    // Act
    const got = workersFor(asks({ most: 1, least: 1 }), { running, queue: [never] }, LIMITS);

    // Assert
    expect(got).toStrictEqual([2]);
  });

  it("aren't kept from it by one whose run can't be found", () => {
    // Arrange
    const lost = suiteOf(runOf({}), { least: 13 });

    // Act
    const got = workersFor(
      asks({ most: 1, least: 1 }),
      { running: [taken(4, {})], queue: [lost] },
      LIMITS,
    );

    // Assert
    expect(got).toStrictEqual([5]);
  });
});

describe("workers, with a run left open", () => {
  const open = having(HERE, [1], { watching: 1 });

  it.each<readonly [Workers, ReturnType<typeof workersFor>]>([
    [13, "never"],
    [12, upTo(13).slice(1)],
  ])("typed as %i: %j", (many, expected) => {
    // Arrange
    const suite = asks({ most: many, least: many, typed: 1 });

    // Act
    const got = workersFor(suite, { running: [open], queue: [] }, LIMITS);

    // Assert
    expect(got).toStrictEqual(expected);
  });

  it.each<readonly [Workers, ReturnType<typeof workersFor>]>([
    [4, [2, 3, 4]],
    [1, "never"],
  ])("untyped, a limit of %i: %j", (inAll, expected) => {
    // Arrange
    const suite = asks({});

    // Act
    const got = workersFor(suite, { running: [open], queue: [] }, limitsOf(inAll));

    // Assert
    expect(got).toStrictEqual(expected);
  });
});

describe("workers, under a project's own limit", () => {
  const own = { workspaceMost: 8 };

  it("are no more than that leaves, whatever's free", () => {
    // Arrange
    const suite = asks({ ...own, least: 1 });

    // Act
    const got = workersFor(suite, { running: [taken(6, {})], queue: [] }, LIMITS);

    // Assert
    expect(got).toStrictEqual([7, 8]);
  });

  it("wait behind one of its own that the limit holds back", () => {
    // Arrange
    const suite = asks({ ...own, most: 1, least: 1 });

    // Act
    const got = workersFor(suite, { running: [taken(6, {})], queue: [asks(own)] }, LIMITS);

    // Assert
    expect(got).toBe("wait");
  });
});

describe("workers, with two projects", () => {
  const own = { workspaceMost: 8 };

  it("don't wait behind another project's, held back by its own", () => {
    // Arrange
    const { suite, row } = waitingThere(own);
    const running = [having(THERE, upTo(6), {}), row];

    // Act
    const got = workersFor(asks({ least: 7 }), { running, queue: [suite] }, LIMITS);

    // Assert
    expect(got).toStrictEqual([7, 8, 9, 10, 11, 12, 13]);
  });

  it("wait behind another project's that its own limit doesn't hold back", () => {
    // Arrange
    const { suite, row } = waitingThere(own);
    const running = [having(THERE, upTo(4), {}), row];

    // Act
    const got = workersFor(asks({ least: 6 }), { running, queue: [suite] }, LIMITS);

    // Assert
    expect(got).toBe("wait");
  });

  it("count a run left open against the project it's in", () => {
    // Arrange
    const open = having(HERE, [1], { watching: 1 });

    // Act
    const got = workersFor(asks({ workspaceMost: 1 }), { running: [open], queue: [] }, LIMITS);

    // Assert
    expect(got).toBe("never");
  });
});
