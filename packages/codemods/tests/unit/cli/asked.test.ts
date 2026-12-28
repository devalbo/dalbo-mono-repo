import { describe, expect, it } from "vitest";
import { askedBy } from "#src/cli/asked.ts";
import type { Text } from "#src/sweeps/code.ts";

/** What's typed after `pnpm codemod`, read (slice-064a). */

const typed = (line: Text) => askedBy(line.split(" "));

/** Why it was refused; what was read, where it wasn't. */
const becauseOf = (line: Text) => {
  const read = typed(line);
  return read.kind === "refused" ? read.refusal.because : JSON.stringify(read);
};

const LENGTHS = "--longest-function 50,49 --longest-file 300,294";

describe("what's typed after pnpm codemod", () => {
  it("is a codemod and its folders, and only says what it would do", () => {
    // Arrange, Act, Assert
    expect(typed("strict-equal --under packages/a --under packages/b")).toStrictEqual({
      kind: "read",
      asked: { codemod: "strict-equal", under: ["packages/a", "packages/b"] },
      saving: "only-says",
    });
  });

  it("saves with --write", () => {
    // Arrange, Act, Assert
    expect(typed("expect-resolves --write --under packages/a")).toMatchObject({ saving: "writes" });
  });

  it("has await-alone's two lengths, each the most and from how many it's told of", () => {
    // Arrange, Act, Assert
    expect(typed(`await-alone --under packages/a ${LENGTHS}`)).toMatchObject({
      asked: {
        longestFunction: { most: 50, tellFrom: 49 },
        longestFile: { most: 300, tellFrom: 294 },
      },
    });
  });
});

describe("what's typed wrongly after pnpm codemod", () => {
  it.each([
    [
      "no such codemod",
      "tidy --under packages/a",
      /^name one codemod: expect-resolves, .*, and not tidy$/u,
    ],
    ["two of them", "strict-equal await-alone --under a", /no other word: await-alone$/u],
    ["no folder", "strict-equal", /^--under is a folder/u],
    ["an option there isn't", "strict-equal --under a --force", /--force/u],
    ["no lengths", "await-alone --under a", /^--longest-function is .*; --longest-file is /u],
    [
      "one length",
      "await-alone --under a --longest-file 300,294",
      /^--longest-function is [^;]*$/u,
    ],
    [
      "a length of one number",
      "await-alone --under a --longest-function 50 --longest-file 300,294",
      /^--longest-function is [^;]*$/u,
    ],
    [
      "a length for another codemod",
      "strict-equal --under a --longest-file 300,294",
      /^--longest-file is for await-alone, and for no other/u,
    ],
  ])("is refused, saying what to type: %s", (_what, line, because) => {
    // Arrange, Act, Assert
    expect(becauseOf(line)).toMatch(because);
  });
});
