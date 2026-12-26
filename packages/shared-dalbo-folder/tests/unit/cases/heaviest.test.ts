import { describe, expect, it } from "vitest";
import { heaviestHold, isHeaviest, reallyKept } from "#src/decide/heaviest.ts";
import { workersFor } from "#src/decide/workersFor.ts";
import type { WorkersForWithHeaviest } from "#src/heaviest.contract.ts";
import { type Asking, decided, numbers, suiteOf } from "#tests/helpers/cases/onTheComputer.ts";

/** cl-rp1's cases of slice-031h1, over the decision alone. The limit is 13 and 4 are kept, where nothing else is said. */

/** How many it gets, or that it waits or never could. */
const gets = (
  mine: Asking,
  others: readonly Asking[] = [],
  inAll = 13,
  kept = 4,
  decide: WorkersForWithHeaviest = workersFor,
) => {
  const got = decided(decide, mine, others, inAll, kept);
  return typeof got === "string" ? got : got.length;
};
const SCENARIOS = { least: 4, most: 13, usually: 2306 };
const MIDDLING = { asked: 9, least: 4, most: 13, usually: 80 };
const SHORT = { asked: 9, least: 1, most: 13, usually: 5 };
/** Scenarios that have so many already, the first unless said. */
const scenariosOn = (many: Asking["most"], from = 1, asked = from): Asking => ({
  ...SCENARIOS,
  asked,
  has: numbers(from, from + many - 1),
});
/** So many runs left open to watch, on the last workers there are. */
const open = (many: Asking["most"]): readonly Asking[] =>
  numbers(1, many).map((at) => ({
    asked: 100 + at,
    least: 1,
    most: 1,
    watching: true,
    has: [14 - at],
  }));

describe("1 to 3: what the heaviest have between them", () => {
  it("is 9 for the first, and the second waits with fewer than its least of them free", () => {
    // Arrange
    const second = { ...SCENARIOS, asked: 2 };

    // Act, Assert
    expect(gets({ ...SCENARIOS, asked: 1 })).toBe(9);
    expect(gets(second, [scenariosOn(9)])).toBe("wait");
    expect(gets(second, [scenariosOn(6)])).toBe("wait");
    expect(gets(second, [scenariosOn(5)])).toBe(4);
  });

  it("leaves a middling suite 4, at once", () => {
    // Act, Assert
    expect(gets(MIDDLING, [scenariosOn(9)])).toBe(4);
  });
});

describe("4 and 5: how many, by the limit and what's kept", () => {
  it.each([
    [13, 4, 9, 4],
    [8, 4, 4, 4],
    [6, 4, 4, 2],
    [5, 4, 4, 1],
    [4, 4, 4, 0],
    [2, 4, 2, 0],
    [13, 0, 13, 0],
  ])("of %i with %i to be kept is %i, and %i really are", (limit, kept, hold, really) => {
    // Act
    const had = heaviestHold(limit, kept);

    // Assert
    expect([had, reallyKept(limit, had)]).toEqual([hold, really]);
  });
});

describe("8 and 9: which are the heaviest", () => {
  it.each<readonly [Partial<Asking>, Asking["most"], boolean]>([
    [{ usually: 199 }, 200, false],
    [{ usually: 200 }, 200, true],
    [{ usually: 200 }, 300, false],
    [{ usually: 300 }, 300, true],
    [{}, 200, false],
    [{ tests: "stress" }, 200, true],
    [{ usually: 2306, watching: true }, 200, false],
    [{ tests: "stress", watching: true }, 200, false],
  ])("%j, from %i seconds: %j", (given, from, expected) => {
    // Arrange
    const suite = suiteOf({ asked: 1, least: 4, most: 13, ...given });

    // Act, Assert
    expect(isHeaviest(suite, from)).toBe(expected);
  });

  it("30: scenarios with no time kept may have all 13, and are long: a least of 4", () => {
    // Act, Assert
    expect(gets({ asked: 1, least: 4, most: 13 })).toBe(13);
    expect(gets({ asked: 9, least: 4, most: 13 }, [scenariosOn(10)])).toBe("wait");
  });
});

describe("16 and 17: one of the heaviest that waits", () => {
  it("doesn't hold a short one back from what it can't have", () => {
    // Arrange
    const others = [scenariosOn(9), { ...SCENARIOS, asked: 2 }];

    // Act, Assert
    expect(gets(SHORT, others)).toBe(4);
  });

  it("keeps what the heaviest may still take: of 7 free, 3 are its, and 4 a middling one's", () => {
    // Arrange
    const others = [scenariosOn(6), { ...SCENARIOS, asked: 2 }];

    // Act, Assert
    expect(gets(MIDDLING, others)).toBe(4);
  });

  it("counts all of them that wait together, and one after them waits for its turn", () => {
    // Arrange
    const others = [scenariosOn(4), { ...SCENARIOS, asked: 2 }, { ...SCENARIOS, asked: 3 }];

    // Act, Assert
    expect(gets(MIDDLING, others)).toBe(4);
    expect(gets({ ...SCENARIOS, asked: 9, least: 1 }, others)).toBe("wait");
  });
});

describe("18 to 20: the least nobody typed", () => {
  it.each([
    [1, 3],
    [2, 2],
    [3, 1],
    [4, "wait"],
  ])("with 9 on scenarios and %i left open, a middling suite gets %j", (left, expected) => {
    // Arrange
    const others = [scenariosOn(9), ...open(left)];

    // Act, Assert
    expect(gets(MIDDLING, others)).toBe(expected);
  });

  it("isn't cut while it's patient: it waits for its most", () => {
    // Arrange
    const others = [scenariosOn(8, 1)];

    // Act, Assert
    expect(gets({ ...MIDDLING, patient: true }, others)).toBe("wait");
    expect(gets(MIDDLING, others)).toBe(5);
    expect(gets({ ...MIDDLING, patient: true })).toBe(13);
  });

  it("isn't cut where nothing is kept, by the setting or by a small limit", () => {
    // Arrange
    const [by, small] = [[scenariosOn(10)], [{ asked: 1, least: 1, most: 1, has: [1] }]];

    // Act, Assert
    expect(gets(MIDDLING, by, 13, 0)).toBe("wait");
    expect(gets(MIDDLING, small, 4)).toBe("wait");
  });

  it("starts on 2 with a limit of 6, all that's really kept there", () => {
    // Act, Assert
    expect(gets(MIDDLING, [scenariosOn(4)], 6)).toBe(2);
  });
});

const typed = (many: Asking["most"]) => ({ asked: 9, least: many, most: many, typed: true });

describe("21: a number that was typed", () => {
  it("is refused over 9 for one of the heaviest, and for nobody else", () => {
    // Act, Assert
    expect(gets({ ...typed(10), usually: 2306 })).toBe("never");
    expect(gets({ ...typed(9), usually: 2306 })).toBe(9);
    expect(gets(typed(10))).toBe(10);
  });

  it("is never started on fewer", () => {
    // Act, Assert
    expect(gets(typed(10), [scenariosOn(9)])).toBe("wait");
    expect(gets(typed(5), [scenariosOn(9)])).toBe("wait");
  });
});

describe("22 to 24: stress, a worktree without this rule, and two projects", () => {
  it("has stress wait behind scenarios on 9, its time known or not", () => {
    // Act, Assert
    expect(gets({ asked: 9, least: 4, most: 13, tests: "stress" }, [scenariosOn(9)])).toBe("wait");
  });

  it("leaves the heaviest none, and never fewer, where an older one's have 11", () => {
    // Arrange
    const others = [scenariosOn(11), { ...SCENARIOS, asked: 2 }];

    // Act, Assert
    expect(gets({ ...SCENARIOS, asked: 9 }, [scenariosOn(11)])).toBe("wait");
    expect(gets(SHORT, others)).toBe(2);
  });

  it("holds two projects' to 9 together, and lets one whose limit is 6 have all 6", () => {
    // Arrange
    const site = { workspace: "site", workspaceMost: 6 };

    // Act, Assert
    expect(gets({ ...SCENARIOS, ...site, asked: 9 })).toBe(6);
    expect(gets({ ...SCENARIOS, asked: 9, least: 3 }, [{ ...scenariosOn(6), ...site }])).toBe(3);
  });
});

/** One ahead counted against workers it can't have: as if none that waits were one of the heaviest. */
const aheadInFull: WorkersForWithHeaviest = (suite, running, queue, limits) =>
  workersFor(
    suite,
    running,
    queue.map((each) => ({ ...each, usualSeconds: null })),
    limits,
  );
/** The cut left out: a least is held to as a typed number is. */
const uncut: WorkersForWithHeaviest = (suite, ...rest) =>
  workersFor({ ...suite, typed: 1 }, ...rest);

describe("26: two faults more, each caught by a case above", () => {
  it("has a short one wait behind scenarios that can't start", () => {
    // Arrange
    const others = [scenariosOn(9), { ...SCENARIOS, asked: 2 }];

    // Act, Assert
    expect(gets(SHORT, others, 13, 4, aheadInFull)).toBe("wait");
  });

  it("has a middling one wait beside a run left open", () => {
    // Arrange
    const others = [scenariosOn(9), ...open(1)];

    // Act, Assert
    expect(gets(MIDDLING, others, 13, 4, uncut)).toBe("wait");
  });
});
