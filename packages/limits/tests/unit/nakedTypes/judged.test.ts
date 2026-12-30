import { describe, expect, it } from "vitest";
import { held, listOf, naked } from "./asked.ts";
import { nakedReport } from "#src/nakedTypes/check.ts";

/** NAKED-02 and NAKED-03 (slice-038): the findings against the list, which only goes down. */

const A = "packages/a/src/a.ts";
const B = "packages/b/src/b.ts";
const WHY = "it makes the brands";
type Report = ReturnType<typeof nakedReport>;
/** What it says of a file, each a line; the summary, which names none, left out. */
const saidOf = ({ lines }: Report, file: typeof A | typeof B) =>
  lines.filter((line) => line.includes(file));

describe("a file not listed", () => {
  it("passes with none, and says it did", () => {
    // Act
    const report = nakedReport([], held(A), listOf([], []));

    // Assert
    expect(report.exit).toBe(0);
    expect(report.lines).toHaveLength(1);
  });

  it("fails with one, by its line and column, each said", () => {
    // Act
    const report = nakedReport(naked(A, 2), held(A), listOf([], []));

    // Assert
    expect(report.exit).toBe(1);
    expect(saidOf(report, A)).toStrictEqual([
      `✗ ${A}:1:5: a naked string: give it a brand (the style guide's "Every string is branded")`,
      `✗ ${A}:2:5: a naked string: give it a brand (the style guide's "Every string is branded")`,
    ]);
  });
});

describe("a listed file", () => {
  it("passes at its count", () => {
    // Act, Assert
    expect(nakedReport(naked(A, 3), held(A), listOf([[A, 3]], [])).exit).toBe(0);
  });

  it("fails grown, each place said, since which is new can't be known", () => {
    // Act
    const report = nakedReport(naked(A, 3), held(A), listOf([[A, 2]], []));

    // Assert
    expect(report.exit).toBe(1);
    const [said = "", ...more] = saidOf(report, A);
    expect(more).toStrictEqual([]);
    expect(said).toMatch(
      /^✗ \S+: 3 naked types, grown from the 2 naked-types\.approved\.json lists/u,
    );
    for (const place of ["1:5", "2:5", "3:5"]) expect(said).toContain(place);
  });

  it("fails shrunk, till its row is lowered to what it says", () => {
    // Act
    const report = nakedReport(naked(A, 3), held(A), listOf([[A, 4]], []));

    // Assert
    expect(report.exit).toBe(1);
    expect(saidOf(report, A)).toStrictEqual([
      `✗ ${A}: 3 naked types, below the 4 naked-types.approved.json lists: lower its row to 3, so it's kept`,
    ]);

    // Act, Assert
    expect(nakedReport(naked(A, 3), held(A), listOf([[A, 3]], [])).exit).toBe(0);
  });
});

describe("a listed file with none left, or beside another", () => {
  it.each([
    ["cleared", held(A)],
    ["gone", held(B)],
  ])("fails %s, till its row is off", (_name, files) => {
    // Act
    const report = nakedReport([], files, listOf([[A, 2]], []));

    // Assert
    expect(report.exit).toBe(1);
    expect(saidOf(report, A)).toStrictEqual([expect.stringContaining("remove its row")]);

    // Act, Assert
    expect(nakedReport([], files, listOf([], [])).exit).toBe(0);
  });

  it("isn't made up for by another: one grown and one shrunk by as many are both said", () => {
    // Arrange
    const found = [...naked(A, 3), ...naked(B, 1)];

    // Act
    const report = nakedReport(
      found,
      held(A, B),
      listOf(
        [
          [A, 2],
          [B, 2],
        ],
        [],
      ),
    );

    // Assert
    expect(saidOf(report, A)).toStrictEqual([expect.stringContaining("grown from the 2")]);
    expect(saidOf(report, B)).toStrictEqual([expect.stringContaining("below the 2")]);
  });
});

describe("a list that isn't as it should be", () => {
  it.each([
    [
      "twice at two counts",
      () =>
        listOf(
          [
            [A, 9],
            [A, 2],
          ],
          [],
        ),
    ],
    [
      "twice at one count",
      () =>
        listOf(
          [
            [A, 2],
            [A, 2],
          ],
          [],
        ),
    ],
    [
      "twice, others between",
      () =>
        listOf(
          [
            [A, 2],
            [B, 1],
            [A, 3],
          ],
          [],
        ),
    ],
    ["at none, which would hide nothing and stay", () => listOf([[A, 0]], [])],
  ])("is refused whole, naming the file: %s", (_name, list) => {
    // Act, Assert
    expect(list).toThrow(A);
  });
});

describe("a list whose files for good aren't as they should be", () => {
  it.each([
    [
      "for good twice",
      () =>
        listOf(
          [[A, 2]],
          [
            [A, WHY],
            [A, "another"],
          ],
        ),
    ],
    ["for good, with no count", () => listOf([[B, 1]], [[A, WHY]])],
    ["for good, with no why", () => listOf([[A, 2]], [[A, ""]])],
  ])("is refused whole, naming the file: %s", (_name, list) => {
    // Act, Assert
    expect(list).toThrow(A);
  });
});

describe("a list with a file counted, and for good", () => {
  it("isn't refused for a file in both: that's a count, and why it's for good", () => {
    // Act, Assert
    expect(() => listOf([[A, 2]], [[A, WHY]])).not.toThrow();
  });
});

const forGood = () => listOf([[A, 3]], [[A, WHY]]);

describe("a file that has to have them", () => {
  it("passes at its count", () => {
    // Act, Assert
    expect(nakedReport(naked(A, 3), held(A), forGood()).exit).toBe(0);
  });

  it.each([
    ["grown", 4, "grown from the 3"],
    ["shrunk", 2, "lower its row to 2"],
    ["cleared", 0, "remove its row"],
  ])("is refused %s, as any other is", (_name, many, says) => {
    // Act
    const report = nakedReport(naked(A, many), held(A), forGood());

    // Assert
    expect(report.exit).toBe(1);
    expect(saidOf(report, A)).toStrictEqual([expect.stringContaining(says)]);
  });
});
