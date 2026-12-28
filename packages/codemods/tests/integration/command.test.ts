import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { TOP } from "#tests/helpers/cases.ts";
import { type Files, ONE, workspaceOf } from "#tests/helpers/onFiles.ts";
import { firstLineOf, typed, wordsOf } from "#tests/helpers/typed.ts";

/** slice-064a, Designs 3 and 5: the program as whoever types it sees it, what it says and what it ends with. */

const SRC = "packages/a/src/three.ts";
const FILES: Files = {
  [ONE]: `${TOP}expect([1]).toEqual([1]);\nexpect([1]).toEqual([1]);\n`,
  [SRC]: `${TOP}expect([1]).not.toEqual([2]);\n`,
};
const TYPED = ["strict-equal", "--under", "packages/a"];
const FUNCTIONS = ["--longest-function", "50,49"];
const FILE_LENGTHS = ["--longest-file", "300,294"];
const AWAITS = ["await-alone", "--under", "packages/a"];

describe("pnpm codemod, typed without --write", () => {
  it(
    "names each file it would change and each line it leaves, saves nothing, and ends with 0",
    async () => {
      // Arrange
      const workspace = await workspaceOf(FILES);

      // Act
      const { exit, out } = await typed(workspace, TYPED);

      // Assert
      expect(exit).toBe("0");
      expect(out).toContain(ONE);
      expect(out).toContain(`${SRC}:3`);
      await expect(workspace.asItIs()).resolves.toStrictEqual(new Map(Object.entries(FILES)));
    },
    PROGRAM_LIMIT_MS,
  );

  it(
    "says first the command that makes the run again, the same however it was typed",
    async () => {
      // Arrange
      const workspace = await workspaceOf(FILES);
      const ran = await typed(workspace, TYPED);
      const line = firstLineOf(ran);

      // Act
      const [again, otherwise] = await Promise.all([
        typed(workspace, wordsOf(line)),
        typed(workspace, ["--under", "packages/a", "strict-equal"]),
      ]);

      // Assert
      expect(line).toMatch(/^pnpm codemod strict-equal /u);
      expect(again).toStrictEqual(ran);
      expect(otherwise).toStrictEqual(ran);
    },
    PROGRAM_LIMIT_MS,
  );
});

describe("pnpm codemod await-alone, typed with how long is too long", () => {
  it(
    "takes the most and from how many it's told of, and says them first as they were typed",
    async () => {
      // Arrange
      const workspace = await workspaceOf(FILES);

      // Act
      const ran = await typed(workspace, [...AWAITS, ...FUNCTIONS, ...FILE_LENGTHS]);

      // Assert
      expect([ran.exit, ran.err]).toStrictEqual(["0", ""]);
      expect(firstLineOf(ran)).toContain("--longest-function 50,49");
      expect(firstLineOf(ran)).toContain("--longest-file 300,294");
    },
    PROGRAM_LIMIT_MS,
  );
});

describe("pnpm codemod, typed wrongly", () => {
  it.each([
    ["a codemod there isn't", ["no-such", "--under", "packages/a"], "no-such"],
    ["no codemod", ["--under", "packages/a"], "codemod"],
    ["no folder", ["strict-equal"], "under"],
    ["an option there isn't", [...TYPED, "--wrote"], "--wrote"],
    ["a folder with no source", ["strict-equal", "--under", "packages/none"], "packages/none"],
    ["await-alone without a function's lengths", [...AWAITS, ...FILE_LENGTHS], "longest-function"],
    ["await-alone without a file's", [...AWAITS, ...FUNCTIONS], "longest-file"],
    [
      "a function's most alone",
      [...AWAITS, "--longest-function", "50", ...FILE_LENGTHS],
      "longest-function",
    ],
    ["a file's most alone", [...AWAITS, ...FUNCTIONS, "--longest-file", "300"], "longest-file"],
    ["a function's lengths for another codemod", [...TYPED, ...FUNCTIONS], "longest-function"],
    ["a file's lengths for another codemod", [...TYPED, ...FILE_LENGTHS], "longest-file"],
  ])(
    "ends with 2 for %s, says which on stderr, and nothing on stdout",
    async (_what, words, named) => {
      // Arrange
      const workspace = await workspaceOf(FILES);

      // Act
      const ran = await typed(workspace, words);

      // Assert
      expect([ran.exit, ran.out]).toStrictEqual(["2", ""]);
      expect(ran.err).toContain(named);
      expect(ran.err).not.toMatch(/^\s+at /mu);
    },
    PROGRAM_LIMIT_MS,
  );
});
