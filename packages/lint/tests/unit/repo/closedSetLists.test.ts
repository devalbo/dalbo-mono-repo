/** From bfg-mono-repo's packages/testing/game-testing/tests/closedSetLists.test.ts at 7ce6e0de0. */
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  closedSetListsIn,
  lineNumberSchema,
  repeatedSetsIn,
  setMembersOf,
  sourceFilesUnder,
} from "@brute-force-games/game-testing/sources";
import type { ClosedSetList, SetMember } from "@brute-force-games/game-testing/sources";
import { expect, describe, it } from "vitest";

/**
 * The duplicate-union check (closedSetLists.ts): the closed sets a source spells out (a string
 * union, a `z.enum` list, a literal list), and the ones spelled out twice, unless one says it's a
 * distinct set.
 */

/** The members of each list in `text`, as a file "a.ts". */
const membersIn = (text: string): (readonly SetMember[])[] =>
  closedSetListsIn({ path: "a.ts", text }).map(({ members }) => members.items);

/** A list at `file`:`line` with `members`, saying it's distinct or not. */
const list = (
  file: string,
  line: number,
  members: SetMember[],
  distinct: boolean,
): ClosedSetList => ({
  file,
  line: lineNumberSchema.parse(line),
  members: setMembersOf(members),
  distinct,
});

describe("the closed sets a source spells out", () => {
  it.each([
    { what: "a string union", text: 'type Side = "second" | "first";' },
    { what: "a z.enum list", text: 'const side = z.enum(["second", "first"]);' },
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
    { what: "an enum of nothing", text: "const side = z.enum();" },
    { what: "a computed enum", text: 'const side = z["enum"](["a", "b"]);' },
    { what: "a declarator with no value", text: "let side;" },
    { what: "a declarator with another value", text: "const side = 1;" },
  ])("passes over $what", ({ text }) => {
    // Act, Assert
    expect(membersIn(text)).toStrictEqual([]);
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
    const lists = closedSetListsIn({ path: "a.ts", text });

    // Assert
    expect(lists.map(({ line, distinct }) => ({ line, distinct }))).toStrictEqual([
      { line: 1, distinct: false },
      { line: 4, distinct: true },
      { line: 8, distinct: false },
    ]);
  });
});

describe("the sets spelled out more than once", () => {
  it("are each set written in two places or more, with every place", () => {
    // Arrange
    const lists = [
      list("a.ts", 1, ["first", "second"], false),
      list("b.ts", 3, ["first", "second"], false),
      list("b.ts", 9, ["heads", "tails"], false),
    ];

    // Act, Assert
    expect(repeatedSetsIn(lists)).toStrictEqual([
      {
        members: setMembersOf(["first", "second"]),
        at: [
          { file: "a.ts", line: 1 },
          { file: "b.ts", line: 3 },
        ],
      },
    ]);
  });

  it("are a number set written twice too, but not numbers and strings that read alike", () => {
    // Arrange
    const lists = [
      list("a.ts", 1, [2, 3], false),
      list("b.ts", 2, [2, 3], false),
      list("c.ts", 3, ["2", "3"], false),
    ];

    // Act, Assert
    expect(repeatedSetsIn(lists)).toStrictEqual([
      {
        members: setMembersOf([2, 3]),
        at: [
          { file: "a.ts", line: 1 },
          { file: "b.ts", line: 2 },
        ],
      },
    ]);
  });

  it("leave out a list that says it's distinct", () => {
    // Arrange
    const lists = [list("a.ts", 1, ["down", "up"], false), list("b.ts", 3, ["down", "up"], true)];

    // Act, Assert
    expect(repeatedSetsIn(lists)).toStrictEqual([]);
  });
});

describe("the sources under a folder", () => {
  it("are its TypeScript files, nested too, in order, without declaration files", () => {
    // Arrange
    const dir = mkdtempSync(join(tmpdir(), "closed-sets-"));
    mkdirSync(join(dir, "inner"));
    writeFileSync(join(dir, "b.ts"), "const b = 1;");
    writeFileSync(join(dir, "inner", "a.tsx"), "const a = 1;");
    writeFileSync(join(dir, "types.d.ts"), "declare const t: number;");
    writeFileSync(join(dir, "notes.md"), "# notes");

    // Act
    const files = sourceFilesUnder(dir).map(({ path, text }) => ({
      path: path.slice(dir.length + 1),
      text,
    }));

    // Assert
    expect(files).toStrictEqual([
      { path: "b.ts", text: "const b = 1;" },
      { path: join("inner", "a.tsx"), text: "const a = 1;" },
    ]);
  });
});
