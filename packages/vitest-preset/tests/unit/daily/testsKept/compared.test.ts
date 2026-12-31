import { describe, expect, it } from "vitest";
import { generated, type Random } from "#src/inTests/seeded.ts";
import type { TestsOfFile } from "#src/daily/testsKept/testsKept.contract.ts";
import { compare, inFile, kept, NOTHING } from "#tests/helpers/keptTests.ts";

/** What's gone, moved and added, and where there are fewer (slice-047f, Designs 1, 2 and 8), by the contract alone. */

const A = "packages/dalbo/tests/unit/a.test.ts";
const B = "packages/dalbo/tests/unit/b.test.ts";
const ELSEWHERE = "packages/facts/tests/unit/c.test.ts";
const UNIT = { place: "packages/dalbo", type: "unit" };

describe("two lists compared", () => {
  it("have nothing to say where they're the same, in whatever order they're given", () => {
    // Arrange
    const was = [inFile(A, kept("one", {}), kept("two", {})), inFile(B, kept("one", {}))];
    const now = [inFile(B, kept("one", {})), inFile(A, kept("two", {}), kept("one", {}))];

    // Act
    const compared = compare(was, now);

    // Assert
    expect(compared).toStrictEqual(NOTHING);
  });

  it("find five property tests gone beside ten unit tests more, and one place with fewer", () => {
    // Arrange
    const PROPERTY = "packages/dalbo/tests/property/p.test.ts";
    const five = ["p1", "p2", "p3", "p4", "p5"].map((name) => kept(name, { type: "property" }));
    const ten = Array.from({ length: 10 }, (_, at) => kept(`u${at}`, {}));

    // Act
    const compared = compare([inFile(PROPERTY, ...five)], [inFile(A, ...ten)]);

    // Assert
    expect(compared).toStrictEqual({
      ...NOTHING,
      gone: [inFile(PROPERTY, ...five)],
      added: 10,
      fewer: [{ place: "packages/dalbo", type: "property", by: 5 }],
    });
  });
});

describe("a place with fewer", () => {
  it("count each place by itself: more in one doesn't hide fewer in another", () => {
    // Arrange
    const was = [inFile(A, kept("one", {}))];
    const now = [inFile(ELSEWHERE, kept("two", {}), kept("three", {}))];

    // Act
    const compared = compare(was, now);

    // Assert
    expect(compared.fewer).toStrictEqual([{ ...UNIT, by: 1 }]);
    expect(compared.added).toBe(2);
  });

  it("name one that's reworded, and don't call it fewer", () => {
    // Arrange
    const was = [inFile(A, kept("one", {}), kept("two", {}))];
    const now = [inFile(A, kept("one", {}), kept("two, said better", {}))];

    // Act
    const compared = compare(was, now);

    // Assert
    expect(compared).toStrictEqual({ ...NOTHING, gone: [inFile(A, kept("two", {}))], added: 1 });
  });
});

describe("a test gone from a file", () => {
  it("find one of two that have one name in a file gone", () => {
    // Arrange
    const was = [inFile(A, kept("one", {}), kept("one", {}))];

    // Act
    const compared = compare(was, [inFile(A, kept("one", {}))]);

    // Assert
    expect(compared).toStrictEqual({
      ...NOTHING,
      gone: [inFile(A, kept("one", {}))],
      fewer: [{ ...UNIT, by: 1 }],
    });
  });

  it("find every test of a file gone, where the file is", () => {
    // Arrange
    const file = inFile(A, kept("one", {}), kept("two", {}));

    // Act
    const compared = compare([file], []);

    // Assert
    expect(compared).toStrictEqual({ ...NOTHING, gone: [file], fewer: [{ ...UNIT, by: 2 }] });
  });
});

describe("a test in another file", () => {
  it.each([
    { where: "of its own package", to: B },
    { where: "of another's", to: ELSEWHERE },
  ])("$where, and no more in its own, has moved: neither gone nor added", ({ to }) => {
    // Arrange
    const was = [inFile(A, kept("one", {}), kept("two", {}))];
    const now = [inFile(A, kept("one", {})), inFile(to, kept("two", {}))];

    // Act
    const compared = compare(was, now);

    // Assert
    expect(compared).toStrictEqual({ ...NOTHING, moved: 1 });
  });

  it("that had one of its name already hasn't taken it in: it's gone", () => {
    // Arrange
    const was = [inFile(A, kept("one", {})), inFile(B, kept("one", {}))];

    // Act
    const compared = compare(was, [inFile(B, kept("one", {}))]);

    // Assert
    expect(compared).toStrictEqual({
      ...NOTHING,
      gone: [inFile(A, kept("one", {}))],
      fewer: [{ ...UNIT, by: 1 }],
    });
  });

  it("that had one already, and has one more of it, has taken it in", () => {
    // Arrange
    const was = [inFile(A, kept("one", {})), inFile(B, kept("one", {}))];

    // Act
    const compared = compare(was, [inFile(B, kept("one", {}), kept("one", {}))]);

    // Assert
    expect(compared).toStrictEqual({ ...NOTHING, moved: 1 });
  });
});

const NAMES = ["one", "two", "three"];
const FILES = [A, B, "packages/dalbo/tests/unit/d.test.ts"];
/** Up to four tests in each of three files, by three names: so names meet, in a file and across them. */
const madeUp = (random: Random): readonly TestsOfFile[] =>
  FILES.map((file) =>
    inFile(
      file,
      ...Array.from({ length: random.below(5) }, () => kept(NAMES[random.below(3)] ?? "one", {})),
    ),
  );
const many = (files: readonly TestsOfFile[]) => files.flatMap(({ tests }) => tests).length;

/** Whether what's said of two lists is the whole of what's between them. */
const wholeOf = (was: readonly TestsOfFile[], now: readonly TestsOfFile[]) => {
  const { gone, moved, added, fewer, weaker } = compare(was, now);
  const less = many(was) - many(now);
  return (
    many(gone) - added === less &&
    moved + many(gone) <= many(was) &&
    weaker.length === 0 &&
    (fewer[0]?.by ?? 0) === Math.max(0, less)
  );
};

describe("made-up lists of one place and type", () => {
  it("lose no test without a word: what's gone and added is the whole difference, and fewer is it too", () => {
    // Arrange
    const pairs: ReturnType<typeof madeUp>[][] = [];

    // Act
    generated(500, (random) => {
      pairs.push([madeUp(random), madeUp(random)]);
    });

    // Assert
    expect(pairs).toHaveLength(500);
    expect(pairs.filter(([was = [], now = []]) => !wholeOf(was, now))).toStrictEqual([]);
  });
});
