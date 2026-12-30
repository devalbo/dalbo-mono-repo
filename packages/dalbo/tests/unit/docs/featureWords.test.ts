import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { asShown, commandSchema, readCommand } from "#tests/helpers/featureWords.ts";

type Words = Parameters<typeof shownWords>[0];
const shownAs = (said: Words, shown: Words) => asShown(shownWords(said), shownWords(shown));
const read = (command: z.input<typeof commandSchema>) => readCommand(commandSchema.parse(command));

describe("readCommand", () => {
  it("reads dalbo's words, quotes taken off, and the variables before them", () => {
    // Act, Assert
    expect(
      read(`DALBO_TIMINGS=1 pnpm dalbo slice add --name "a <part>; it's" --note 'b'`),
    ).toStrictEqual({
      vars: { DALBO_TIMINGS: "1" },
      args: ["slice", "add", "--name", "a <part>; it's", "--note", "b"],
    });
  });

  it.each([
    "git switch -c slice-001-x main",
    "npx dalbo slices",
    "pnpm install",
    "pnpm dalbo slices; git push",
    "pnpm dalbo slices > out.txt",
    "DALBO_TIMINGS=1",
  ])("refuses what isn't pnpm dalbo alone: %s", (command) => {
    // Act, Assert
    expect(() => read(command)).toThrow("runs only pnpm dalbo");
  });
});

describe("asShown", () => {
  it("is what's shown where every line matches, … standing for some of a line", () => {
    // Act, Assert
    expect(shownAs("added … (a.b)\nto … and …", "added 3m9 (a.b)\nto x and y")).toBe(
      "added 3m9 (a.b)\nto x and y",
    );
  });

  it.each([
    ["a word changed", "added … to sqlite", "added 3m9 to evolu"],
    ["… over a line's end", "added … to sqlite", "added 3m9\n to sqlite"],
    ["… for nothing", "added … to sqlite", "added  to sqlite"],
    ["a dot as any character", "a.b", "axb"],
    ["a line missing", "one\ntwo", "one"],
    ["a line more", "one", "one\ntwo"],
    ["a line's beginning alone", "one", "one more"],
  ])("isn't what's shown: %s", (_what, said, shown) => {
    // Act, Assert
    expect(shownAs(said, shown)).not.toBe(shown);
  });
});
