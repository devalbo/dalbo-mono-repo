/** From bfg-mono-repo's packages/testing/game-testing/tests/closedSetLists.test.ts at 7ce6e0de0. */
import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { closedSetListsIn, repeatedSetsIn } from "#src/repo/closedSetLists.ts";
import type { Words } from "#tests/helpers/written.ts";

/**
 * The closed sets a source spells out (a string
 * union, a `z.enum` list, a literal list), and the ones spelled out twice, unless one says it's a
 * distinct set.
 */

const listsIn = (text: Words, path: Words) =>
  closedSetListsIn({ path: repoPathSchema.parse(path), text: fileTextSchema.parse(text) });

/** The members of each list in `text`. */
const membersIn = (text: Words) => listsIn(text, "a.ts")?.map(({ members }) => members);

/** Every list in files `a.ts`, `b.ts` and on, each with its text. */
const listsAcross = (...texts: readonly Words[]) =>
  texts.flatMap((text, at) => listsIn(text, `${"abc".charAt(at)}.ts`) ?? []);

describe("the closed sets a source spells out", () => {
  it.each([
    { what: "a string union", text: 'type Side = "second" | "first";' },
    { what: "a z.enum list", text: 'const side = z.enum(["second", "first"]);' },
    { what: "a z.literal list", text: 'const side = z.literal(["second", "first"]);' },
    { what: "a literal list", text: 'const SIDES = ["second", "first"];' },
    { what: "a literal list with `as const`", text: 'const SIDES = ["second", "first"] as const;' },
    {
      what: "a literal list that satisfies a type",
      text: 'const SIDES = ["second", "first"] satisfies string[];',
    },
  ])("finds $what, its members sorted", ({ text }) => {
    // Act, Assert
    expect(membersIn(text)).toStrictEqual([["first", "second"]]);
  });

  it.each([
    { what: "a number union", text: "type Seats = 10 | 9;" },
    { what: "a number list", text: "const SEATS = [10, 9];" },
    { what: "a z.literal list of numbers", text: "const seats = z.literal([10, 9]);" },
  ])("finds $what, its members sorted as numbers", ({ text }) => {
    // Act, Assert
    expect(membersIn(text)).toStrictEqual([[9, 10]]);
  });

  it.each([
    { what: "a one-member union", text: 'type Only = "one" | never;' },
    { what: "a union with a non-string", text: 'type Mixed = "one" | 2;' },
    { what: "a list with a non-string", text: 'const mixed = ["one", 2];' },
    { what: "a union of negative numbers", text: "type Below = -1 | -2;" },
    { what: "a list of booleans", text: "const FLAGS = [true, false];" },
    { what: "a list with a hole", text: 'const holes = ["one", , "two"];' },
    { what: "a list with a spread", text: 'const spread = ["one", ...rest];' },
    { what: "a single string", text: 'const ONE = ["one"];' },
    { what: "an enum of something else", text: "const side = z.enum(SIDES);" },
    { what: "another call", text: 'const side = z.union(["a", "b"]);' },
    { what: "a z.literal of one", text: 'const side = z.literal("one");' },
    { what: "an enum of nothing", text: "const side = z.enum();" },
    { what: "a z.union of something named elsewhere", text: "const side = z.union(SIDES);" },
    { what: "a z.union of nothing", text: "const side = z.union();" },
    { what: "a computed enum", text: 'const side = z["enum"](["a", "b"]);' },
    { what: "a declarator with no value", text: "let side;" },
    { what: "a declarator with another value", text: "const side = 1;" },
  ])("passes over $what", ({ text }) => {
    // Act, Assert
    expect(membersIn(text)).toStrictEqual([]);
  });
});

describe("a closed set spelled out as a z.union (cl-rp1/553)", () => {
  it.each([
    {
      what: "single literals",
      text: 'const side = z.union([z.literal("second"), z.literal("first")]).nullable();',
      members: [["first", "second"]],
    },
    {
      what: "numbers, one within another",
      text: "const seats = z.union([z.literal(10), z.union([z.literal(9)])]);",
      members: [[9, 10]],
    },
    {
      what: "a schema among them",
      text: 'const side = z.union([z.literal("a"), other]);',
      members: [],
    },
    { what: "a list's name", text: "const side = z.union(SIDES);", members: [] },
    {
      what: "words and numbers",
      text: 'const side = z.union([z.literal("a"), z.literal(1)]);',
      members: [],
    },
  ])("is read of $what", ({ text, members }) => {
    // Act, Assert
    expect(membersIn(text)).toStrictEqual(members);
  });
});

describe("a source that isn't TypeScript", () => {
  it("is told as that, and not as one with no sets", () => {
    // Act
    const lists = listsIn("const = ;", "a.ts");

    // Assert
    expect(lists).toBeNull();
  });
});

describe("a list's place", () => {
  it("notes each list's line, and whether a comment just above its statement says it's distinct", () => {
    // Arrange
    const text = [
      'type Plain = "a" | "b";',
      "// distinct set: up and down on a board, not in a log",
      "export type Marked =",
      '  | "a"',
      '  | "b";',
      "// distinct set: too far above",
      "",
      'type Far = "a" | "b";',
    ].join("\n");

    // Act
    const lists = listsIn(text, "a.ts");

    // Assert
    expect(lists?.map(({ line, distinct }) => ({ line, distinct }))).toStrictEqual([
      { line: 1, distinct: false },
      { line: 4, distinct: true },
      { line: 8, distinct: false },
    ]);
  });
});

describe("the sets spelled out more than once", () => {
  it("are each set written in two places or more, however it's written, with every place", () => {
    // Arrange
    const lists = listsAcross(
      'type Side = "first" | "second";',
      '\n\nconst SIDES = ["second", "first"];\nconst COIN = ["heads", "tails"];',
    );

    // Act
    const repeated = repeatedSetsIn(lists);

    // Assert
    expect(repeated).toStrictEqual([
      {
        members: ["first", "second"],
        at: [
          { file: "a.ts", line: 1 },
          { file: "b.ts", line: 3 },
        ],
      },
    ]);
  });

  it("are a number set written twice too, but not numbers and strings that read alike", () => {
    // Arrange
    const lists = listsAcross("type N = 2 | 3;", "const N = [3, 2];", 'const S = ["2", "3"];');

    // Act
    const repeated = repeatedSetsIn(lists);

    // Assert
    expect(repeated).toStrictEqual([
      {
        members: [2, 3],
        at: [
          { file: "a.ts", line: 1 },
          { file: "b.ts", line: 1 },
        ],
      },
    ]);
  });
});

describe("a set that says it's distinct", () => {
  it("isn't one spelled out again", () => {
    // Arrange
    const lists = listsAcross(
      'type Way = "up" | "down";',
      '// distinct set: a log\'s\ntype Log = "up" | "down";',
    );

    // Act
    const repeated = repeatedSetsIn(lists);

    // Assert
    expect(repeated).toStrictEqual([]);
  });
});
