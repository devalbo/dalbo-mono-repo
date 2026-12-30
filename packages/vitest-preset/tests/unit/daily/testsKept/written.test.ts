import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { writtenInTypeScript } from "#src/daily/testsKept/written.ts";
import type { testFileSchema, testFileTextSchema } from "#src/tags/tags.contract.ts";
import { fileAt, textOf } from "#tests/helpers/tagged.ts";

/** The tests written in a TypeScript file, by what it parses to (slice-047f, Design 3): none of it is run. */

type Path = z.input<typeof testFileSchema>;
type Line = z.input<typeof testFileTextSchema>;
const UNIT = "packages/dalbo/tests/unit/a.test.ts";
const read = (file: Path, ...lines: readonly Line[]) => {
  const said = writtenInTypeScript(fileAt(file), textOf(...lines));
  if (said.is === "does-not-parse") throw new Error(`${said.file} doesn't parse`);
  return said.tests.tests;
};
const namesIn = (...lines: readonly Line[]) => read(UNIT, ...lines).map(({ name }) => name);

describe("the tests written in a file", () => {
  it("are each named with what they're under, and a comment's or a string's isn't one", () => {
    // Arrange
    const lines = [
      `describe("a", () => { it("one", () => {}); describe("b", () => { test("two", f); }); });`,
      `// it("in a comment", f);`,
      `const text = 'it("in a string", f)';`,
      `it("alone", f);`,
    ];

    // Act
    const names = namesIn(...lines);

    // Assert
    expect(names.toSorted()).toStrictEqual(["a > b > two", "a > one", "alone"]);
  });

  it.each([
    { how: "an array", table: "[1, 2, 3]", many: 3 },
    { how: "an array as const", table: "[[1, 2], [3, 4]] as const", many: 2 },
    { how: "an array that satisfies a type", table: "[1, 2] satisfies Rows", many: 2 },
    { how: "a name", table: "ROWS", many: 1 },
    { how: "a call", table: "rowsOf(4)", many: 1 },
  ])("are one for each row of a table written there: $how, $many", ({ table, many }) => {
    // Arrange
    const lines = [`it.each(${table})("each %s", f);`, `it.for(${table})("for %s", f);`];

    // Act
    const names = namesIn(...lines);

    // Assert
    expect(names.filter((name) => name === "each %s")).toHaveLength(many);
    expect(names.filter((name) => name === "for %s")).toHaveLength(many);
  });
});

describe("the tests under a table, and in a file with none", () => {
  it("are one for each row of what they're under, times their own", () => {
    // Arrange
    const line = `describe.each([1, 2])("on %i", () => { it("a", f); it.each([1, 2, 3])("b %i", f); });`;

    // Act
    const names = namesIn(line);

    // Assert
    expect(names.filter((name) => name.endsWith("a"))).toHaveLength(2);
    expect(names.filter((name) => name.endsWith("b %i"))).toHaveLength(6);
  });

  it("don't parse where the file doesn't, and it's named", () => {
    // Arrange
    const file = fileAt(UNIT);

    // Act
    const said = writtenInTypeScript(file, textOf(`it("one", () => {`));

    // Assert
    expect(said).toStrictEqual({ is: "does-not-parse", file });
  });

  it.each<[word: "it" | "describe", many: 6 | 3]>([
    ["it", 6],
    ["describe", 3],
  ])("are one for each row of a table in backquotes: %s", (word, many) => {
    // Arrange
    const lines = [
      `${word}.each\`a | b`,
      `  \${1} | \${2}`,
      `  \${3} | \${4}`,
      `  \${5} | \${6}\`("takes $a", () => { it("inside", f); });`,
    ];

    // Act
    const names = namesIn(...lines);

    // Assert
    expect(names.filter((name) => name.startsWith("takes"))).toHaveLength(many);
  });
});

describe("the names and the parse of what's written", () => {
  it("are one where what's in backquotes is no table, or a title is left out", () => {
    // Arrange
    const line = 'describe("a", () => { it(); it.skip`b`("c", f); });';

    // Act
    const names = namesIn(line);

    // Assert
    expect(names).toStrictEqual(["a > (no title)", "a > c"]);
  });

  it("are said to have no title where one alone has none, as any call of something named `it` has", () => {
    // Arrange
    const line = "await it.makes();";

    // Act
    const names = namesIn(line);

    // Assert
    expect(names).toStrictEqual(["(no title)"]);
  });

  it("are named by the code that gives a title, where it isn't written whole", () => {
    // Arrange
    const line = "it(titleOf(1), f);";

    // Act
    const names = namesIn(line);

    // Assert
    expect(names).toStrictEqual(["titleOf(1)"]);
  });

  it("are none in a file that has none", () => {
    // Arrange
    const line = "export const one = 1;";

    // Act
    const names = namesIn(line);

    // Assert
    expect(names).toStrictEqual([]);
  });
});

describe("a test's level, first run and stores", () => {
  it.each([
    { file: UNIT, type: "unit", runs: "check+" },
    { file: "packages/dalbo/tests/property/a.test.ts", type: "property", runs: "check+" },
    { file: "packages/dalbo/tests/seams/a.test.ts", type: "integration", runs: "check+" },
    { file: "packages/dalbo/tests/integration/b/a.test.ts", type: "integration", runs: "check+" },
    { file: "packages/dalbo/tests/stress/a.test.ts", type: "stress", runs: "daily+" },
    { file: "packages/facts/shared-test/a.ts", type: "shared", runs: "check+" },
  ])("are its folder's where no tag says: $file, $type", ({ file, type, runs }) => {
    // Arrange
    const line = `it("one", f);`;

    // Act
    const tests = read(file, line);

    // Assert
    expect(tests).toStrictEqual([{ name: "one", type, runs, setup: "any" }]);
  });

  it.each([
    { tags: `"test-phase:daily+"`, level: { runs: "daily+" } },
    { tags: `"test-phase:by-hand"`, level: { runs: "by-hand" } },
    { tags: `"blocked-by:slice-001"`, level: { runs: "blocked" } },
    { tags: `"test-type:integration"`, level: { type: "integration" } },
    { tags: `"store-setup:sqlite-only"`, level: { setup: "sqlite-only" } },
  ])("are its tags' where they say: $tags", ({ tags, level }) => {
    // Arrange
    const line = `it("one", { tags: [${tags}] }, f);`;

    // Act
    const tests = read(UNIT, line);

    // Assert
    expect(tests).toStrictEqual([
      { name: "one", type: "unit", runs: "check+", setup: "any", ...level },
    ]);
  });
});

describe("a test under one with tags", () => {
  it("are what it's under says, and its own before that", () => {
    // Arrange
    const lines = [
      `describe("a", { tags: ["test-phase:daily+"] }, () => {`,
      `it("one", f); it("two", { tags: ["test-phase:by-hand"] }, f); });`,
    ];

    // Act
    const tests = read(UNIT, ...lines);

    // Assert
    expect(tests.map(({ name, runs }) => `${name}: ${runs}`).toSorted()).toStrictEqual([
      "a > one: daily+",
      "a > two: by-hand",
    ]);
  });
});
