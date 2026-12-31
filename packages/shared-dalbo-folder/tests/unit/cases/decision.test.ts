import { describe, expect, it } from "vitest";
import { workersFor } from "#src/decide/workersFor.ts";
import { type Asking, decided, numbers } from "#tests/helpers/cases/onTheComputer.ts";

/** cl-rp1's cases 1 to 8 of slice-031h2: the decision, with nothing outside it. The limit is 13 where none is said. */

const onSo = (inAll: Parameters<typeof decided>[3], mine: Asking, others: readonly Asking[]) =>
  decided(workersFor, mine, others, inAll);
const on = (mine: Asking, others: readonly Asking[]) => onSo(13, mine, others);
/** One that has the first so many, and holds nobody back. */
const has = (many: Asking["most"], more: Partial<Asking>): Asking => ({
  asked: 1,
  least: 1,
  most: 13,
  has: numbers(1, many),
  ...more,
});
type Decided = ReturnType<typeof on>;
/** What's given in order; what isn't a number of workers is as it was. */
const inOrder = (got: Decided) =>
  got === "wait" || got === "never" ? got : got.toSorted((a, b) => a - b);
/** How many it has; null where it waits. */
const manyOf = (got: Decided) => (got === "wait" ? null : got.length);
const WATCHING: Asking = { asked: 1, least: 1, most: 1, watching: true, has: [1] };
const OTHER = "site";

describe("1: what's free", () => {
  it.each([
    ["nothing running", [], numbers(1, 13)],
    ["9 taken", [has(9, {})], numbers(10, 13)],
    ["10 taken, fewer free than its least", [has(10, {})], "wait"],
  ])("is all it gets, each number once: %s", (_what, others, given) => {
    // Arrange
    const mine = { asked: 9, least: 4, most: 13 };

    // Act
    const got = on(mine, others);

    // Assert
    expect(inOrder(got)).toStrictEqual(given);
  });
});

describe("2 and 3: in turn", () => {
  const ahead: Asking = { asked: 2, least: 4, most: 13 };

  it.each([
    ["starts where the one ahead still has its least", 8, 1, 1],
    ["waits where it wouldn't", 9, 1, null],
    ["takes no more than leaves the one ahead its least", 7, 13, 2],
  ])("%s", (_what, taken, most, many) => {
    // Arrange
    const others = [has(taken, {}), ahead];

    // Act
    const got = on({ asked: 9, least: 1, most }, others);

    // Assert
    expect(manyOf(got)).toBe(many);
  });

  it("leaves the least of all that are ahead, and not only the first's", () => {
    // Arrange
    const others = [has(4, {}), { ...ahead, asked: 2 }, { ...ahead, asked: 3 }];

    // Act
    const got = on({ asked: 9, least: 1, most: 13 }, others);

    // Assert
    expect(got).toHaveLength(1);
  });
});

describe("4: a typed number", () => {
  it.each([
    [7, 6],
    [8, null],
  ])("is that many or none: 6, with %i of 13 taken", (taken, many) => {
    // Arrange
    const mine = { asked: 9, least: 6, most: 6, typed: true };

    // Act
    const got = on(mine, [has(taken, {})]);

    // Assert
    expect(manyOf(got)).toBe(many);
  });
});

describe("5 and 6: with a run left open to watch files", () => {
  it.each([
    ["a typed 13 is never", { least: 13, most: 13, typed: true }, 13, "never"],
    ["a typed 12 has the rest", { least: 12, most: 12, typed: true }, 13, numbers(2, 13)],
    ["a least nobody typed comes down to what's left", { least: 4, most: 13 }, 4, [2, 3, 4]],
    ["a limit of 1 leaves nobody any", { least: 1, most: 13 }, 1, "never"],
  ])("%s", (_what, asking, inAll, given) => {
    // Arrange
    const mine: Asking = { asked: 9, ...asking };

    // Act
    const got = onSo(inAll, mine, [WATCHING]);

    // Assert
    expect(got).toStrictEqual(given);
  });
});

describe("7 and 8: a project's own limit, and who holds whom back", () => {
  it("gives no more than its project has left, though more are free", () => {
    // Arrange
    const others = [has(6, { workspaceMost: 8 })];

    // Act
    const got = on({ asked: 9, least: 1, most: 13, workspaceMost: 8 }, others);

    // Assert
    expect(got).toHaveLength(2);
  });

  it("isn't held back by one ahead that can never start", () => {
    // Arrange
    const never: Asking = { asked: 2, least: 13, most: 13, typed: true };

    // Act
    const got = on({ asked: 9, least: 1, most: 13 }, [WATCHING, never]);

    // Assert
    expect(got).toHaveLength(12);
  });

  it("is held back by one its own project's limit holds, and one of another project isn't", () => {
    // Arrange
    const others = [
      has(6, { workspaceMost: 8 }),
      { asked: 2, least: 4, most: 8, workspaceMost: 8 },
    ];
    const mine = { asked: 9, least: 1, most: 13 };

    // Act
    const [same, another] = [
      on({ ...mine, workspaceMost: 8 }, others),
      on({ ...mine, workspace: OTHER }, others),
    ];

    // Assert
    expect(same).toBe("wait");
    expect(another).toHaveLength(7);
  });
});
