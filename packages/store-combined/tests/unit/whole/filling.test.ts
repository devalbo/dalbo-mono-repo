import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { copiedSchema, leftSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { type Asked, filling, isAlwaysTheStores, type Row } from "#tests/helpers/filling.ts";
import { OTHER } from "#tests/helpers/notes.ts";
import { ME, TRIO } from "#tests/helpers/together.ts";

/** Stores made whole: each given what the others have and it hasn't (slice-062h, Design 2). */

const MINE: Row = { fact: sliceAddedFact({ sliceName: "mine" }), author: ME };
const THEIRS: Row = { fact: sliceAddedFact({ sliceName: "theirs" }), author: OTHER };
const NOBODYS: Row = { fact: sliceAddedFact({ sliceName: "nobody's" }), author: null };

/** The row as it's said of a store. */
const said = ({ fact, author }: Row) => ({ type: fact.type, id: idOf(fact, author), author });

describe("a row that some store lacks", () => {
  it.each<readonly [HeldStore, HeldStore]>([
    ["sqlite", "evolu"],
    ["evolu", JSONL_FS],
    [JSONL_FS, "sqlite"],
  ])("in %s alone, is in all three after, %s among them", async (from, to) => {
    // Arrange
    const had = { sqlite: [], evolu: [], [JSONL_FS]: [], [from]: [MINE] };
    const { whole, holding } = filling(had, [], isAlwaysTheStores);

    // Act
    const { copied, left, made } = await whole.madeWhole(ME);

    // Assert
    expect(holding(MINE)).toStrictEqual(TRIO);
    expect(copied.map((each) => each.to)).toContain(to);
    expect(copied).toHaveLength(2);
    expect([left, made]).toStrictEqual([[], []]);
  });
});

describe("what's said of a store made whole", () => {
  it("is said by its kind, its id, whose it is and its fields", async () => {
    // Arrange
    const { whole } = filling({ sqlite: [MINE], [JSONL_FS]: [] }, [], isAlwaysTheStores);

    // Act
    const { copied } = await whole.madeWhole(ME);

    // Assert
    expect(copied).toMatchObject([{ row: said(MINE), to: JSONL_FS, fact: { sliceName: "mine" } }]);
    expect(copied.map((each) => copiedSchema.safeParse(each).success)).toStrictEqual([true]);
  });

  it("is nothing at all where the stores agree, and each is closed", async () => {
    // Arrange
    const { whole, steps } = filling({ sqlite: [MINE], evolu: [MINE] }, [], isAlwaysTheStores);

    // Act
    const done = await whole.madeWhole(ME);

    // Assert
    expect(done).toStrictEqual({ is: "several", made: [], copied: [], left: [] });
    expect(steps()).toStrictEqual([
      "sqlite opened",
      "evolu opened",
      "sqlite closed",
      "evolu closed",
    ]);
  });
});

describe("a row that a store can't be given", () => {
  it("is left where only its author may copy it, and given to the store that takes anybody's", async () => {
    // Arrange
    const had = { sqlite: [THEIRS], evolu: [], [JSONL_FS]: [] };
    const { whole, holding } = filling(had, [], isAlwaysTheStores);

    // Act
    const { left } = await whole.madeWhole(ME);

    // Assert
    expect(holding(THEIRS)).toStrictEqual(["sqlite", JSONL_FS]);
    expect(left).toMatchObject([
      { row: said(THEIRS), missingFrom: "evolu", why: "its-authors-to-copy" },
    ]);
  });

  it("is left in every store where it has no author, and never signed as the runner", async () => {
    // Arrange
    const had = { sqlite: [NOBODYS], evolu: [], [JSONL_FS]: [] };
    const { whole, holding } = filling(had, [], isAlwaysTheStores);

    // Act
    const { copied, left } = await whole.madeWhole(ME);

    // Assert
    expect(holding(NOBODYS)).toStrictEqual(["sqlite"]);
    expect(copied).toStrictEqual([]);
    expect(left.map(({ missingFrom, why }) => [missingFrom, why])).toStrictEqual([
      ["evolu", "has-no-author"],
      [JSONL_FS, "has-no-author"],
    ]);
    expect(left.map((each) => leftSchema.safeParse(each).success)).toStrictEqual([true, true]);
  });
});

describe("a row that a store is known never to take", () => {
  it("is neither given to it nor said to be left, and the others are given it", async () => {
    // Arrange
    const had = { sqlite: [MINE], evolu: [], [JSONL_FS]: [] };
    const asked: readonly Asked[] = [{ at: "evolu", neverTakes: [MINE] }];
    const { whole, holding } = filling(had, asked, isAlwaysTheStores);

    // Act
    const { copied, left } = await whole.madeWhole(ME);

    // Assert
    expect(holding(MINE)).toStrictEqual(["sqlite", JSONL_FS]);
    expect(copied.map(({ to }) => to)).toStrictEqual([JSONL_FS]);
    expect(left).toStrictEqual([]);
  });
});

describe("a store that was lost", () => {
  it("is named as missing, and as made, filled from the others and put in its place last", async () => {
    // Arrange
    const had = { sqlite: [], evolu: [MINE], [JSONL_FS]: [] };
    const again = { isApart: true };
    const { whole, holding, steps } = filling(had, [{ at: "sqlite", again }], isAlwaysTheStores);

    // Act
    const { made } = await whole.madeWhole(ME);

    // Assert
    expect(whole.missing()).toStrictEqual(["sqlite"]);
    expect(made).toStrictEqual(["sqlite"]);
    expect(holding(MINE)).toStrictEqual(TRIO);
    expect(steps().slice(-3)).toStrictEqual(["evolu closed", "jsonl-fs closed", "sqlite placed"]);
  });

  it("is made even with no row to fill it with", async () => {
    // Arrange
    const asked: readonly Asked[] = [{ at: JSONL_FS, again: {} }];
    const { whole, steps } = filling({ sqlite: [], [JSONL_FS]: [] }, asked, isAlwaysTheStores);

    // Act
    const { made } = await whole.madeWhole(ME);

    // Assert
    expect(made).toStrictEqual([JSONL_FS]);
    expect(steps().at(-1)).toBe("jsonl-fs placed");
  });
});
