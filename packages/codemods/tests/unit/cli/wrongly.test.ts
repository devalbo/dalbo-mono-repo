import { describe, expect, it } from "vitest";
import { askedBy } from "#src/cli/asked.ts";
import { movingAskedBy } from "#src/cli/moving/asked.ts";
import type { Text } from "#src/sweeps/code.ts";

/** What's said of what was typed wrongly, to its last word, where a fault was caught by no test (slices 064a and 064b). */

const UNDER = "--under is a folder, its path from the root, given once for each and at least once";
const MOVES =
  "each --from has its --to, two paths from the root, and it goes somewhere else, and not into itself";
const RENAMES =
  "--file is a file's path from the root, --name a name or a type's member with a dot, and --to another name";
const UNKNOWN = "Unknown option '--force'";

const saidOf = (line: Text) => {
  const typed = line.split(" ");
  const read = movingAskedBy(typed) ?? askedBy(typed);
  return read.kind === "refused" ? read.refusal.because : JSON.stringify(read);
};

describe("what's typed wrongly", () => {
  it.each([
    ["strict-equal one two --under a", "one codemod at a time, and no other word: one two"],
    ["strict-equal", UNDER],
    ["move --from a/one.ts", MOVES],
    ["rename --file a/one.ts --name opened", RENAMES],
    ["rename --name opened --to openedFor", RENAMES],
  ])("is told of in these words alone: %s", (line, words) => {
    // Act
    const said = saidOf(line);

    // Assert
    expect(said).toBe(words);
  });

  it("names no codemod that wasn't typed", () => {
    // Act
    const said = saidOf("--under a");

    // Assert
    expect(said).toMatch(/^name one codemod: .+, move or rename$/u);
  });

  it.each(["strict-equal --under a --force", "move --force"])(
    "is told of in Node's words, without its error's name: %s",
    (line) => {
      // Act
      const said = saidOf(line);

      // Assert
      expect(said.startsWith(UNKNOWN)).toBe(true);
    },
  );

  it.each(["x50,49", "50,49x"])("has a length that's two numbers and no more: %s", (length) => {
    // Act
    const said = saidOf(
      `await-alone --under a --longest-file 300,294 --longest-function ${length}`,
    );

    // Assert
    expect(said).toMatch(/^--longest-function is /u);
  });
});
