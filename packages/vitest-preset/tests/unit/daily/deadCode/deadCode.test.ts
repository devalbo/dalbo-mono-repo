import { describe, expect, it } from "vitest";
import { deadCodeOf, type KnipJson } from "#src/daily/deadCode/deadCode.ts";

/** What a daily keeps of knip's two reports (slice-023c). */

const knipPackage = { name: "knip", version: "6.57.0" };
const report = (...issues: readonly KnipJson[]) => ({ issues, suppressed: {} });
const NONE = report();
const words = { file: "src/words.ts", exports: [{ name: "plural", line: 3 }], types: [] };

describe("what knip found, as the daily keeps it", () => {
  it("is nothing, with knip's version, where neither run found any", () => {
    // Act, Assert
    expect(deadCodeOf({ knipPackage, everything: NONE, production: NONE })).toStrictEqual({
      knipVersion: "6.57.0",
      found: [],
    });
  });

  it("is the run with the tests' where both found it, and the other's where only a test uses it", () => {
    // Arrange
    const both = { ...words, exports: [{ name: "plural" }, { name: "only" }] };

    // Act
    const { found } = deadCodeOf({
      knipPackage,
      everything: report(words),
      production: report(both),
    });

    // Assert
    expect(found).toStrictEqual([
      { kind: "export", file: "src/words.ts", name: "only", foundBy: "production" },
      { kind: "export", file: "src/words.ts", name: "plural", foundBy: "everything" },
    ]);
  });

  it("has each kind by the contract's word, a file with no name", () => {
    // Arrange
    const everything = report(
      { file: "src/alone.ts", files: [{ name: "src/alone.ts" }] },
      { file: "src/a.ts", types: [{ name: "Shape" }], unlisted: [{ name: "zod" }] },
      { file: "package.json", dependencies: [{ name: "x" }], devDependencies: [{ name: "w" }] },
    );

    // Act
    const { found } = deadCodeOf({ knipPackage, everything, production: NONE });

    // Assert
    expect(found.map(({ kind, file, name }) => [kind, file, name])).toStrictEqual([
      ["dependency", "package.json", "w"],
      ["dependency", "package.json", "x"],
      ["type", "src/a.ts", "Shape"],
      ["unlisted", "src/a.ts", "zod"],
      ["file", "src/alone.ts", null],
    ]);
  });
});

describe("the list's order", () => {
  it("is in byte order, by file, then kind, then name, whichever came first", () => {
    // Arrange
    const everything = report(
      { file: "b.ts", types: [{ name: "a" }], exports: [{ name: "z" }, { name: "Z" }] },
      { file: "B.ts", exports: [{ name: "a" }] },
    );

    // Act
    const { found } = deadCodeOf({ knipPackage, everything, production: NONE });

    // Assert
    expect(found.map(({ file, kind, name }) => `${file} ${kind} ${name}`)).toStrictEqual([
      "B.ts export a",
      "b.ts export Z",
      "b.ts export z",
      "b.ts type a",
    ]);
  });

  it("has a name once where knip gives it twice", () => {
    // Arrange
    const twice = report({ file: "a.ts", unlisted: [{ name: "zod" }, { name: "zod" }] });

    // Act, Assert
    expect(deadCodeOf({ knipPackage, everything: twice, production: NONE }).found).toHaveLength(1);
  });
});

describe("what isn't read is refused", () => {
  it.each([
    [
      "a kind the contract hasn't",
      report({ file: "a.ts", binaries: [{ name: "moon" }] }),
      "binaries",
    ],
    [
      "a name that isn't there",
      report({ file: "a.ts", exports: [{ line: 3 }] }),
      "expected string",
    ],
    ["a report with no issues in it", {}, "expected array"],
  ])("%s", (_what, everything, why) => {
    // Act, Assert
    expect(() => deadCodeOf({ knipPackage, everything, production: NONE })).toThrow(why);
  });

  it("but a kind the contract hasn't is let by where none of it was found", () => {
    // Arrange
    const everything = report({ file: "a.ts", binaries: [], exports: [{ name: "x" }] });

    // Act, Assert
    expect(deadCodeOf({ knipPackage, everything, production: NONE }).found).toHaveLength(1);
  });
});
