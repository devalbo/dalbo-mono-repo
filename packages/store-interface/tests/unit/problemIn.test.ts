import type { shownWordsSchema } from "dalbo-brands";
import type { z } from "zod";
import { describe, expect, it } from "vitest";
import { problemIn, sqliteNumberIn } from "#src/problemIn.ts";
import type { storeProblemSchema } from "#src/storeProblem.ts";

/** What was wrong in a store, found in what was thrown, and never in the error's own words (slice-033d, Design 3). */

type Said = z.input<typeof shownWordsSchema>;
type Problem = z.input<typeof storeProblemSchema>;

const SECRET = "a-secret-in-the-error";
/** What an error may have on it besides its words. */
interface Fields {
  readonly name?: Said;
  readonly code?: Said;
  readonly errcode?: Said | Extract<Problem, { readonly is: "sqlite" }>["number"];
}
const errorOf = (fields: Fields, cause?: Error): Error =>
  Object.assign(new Error(SECRET, { cause }), fields);

describe("what was wrong, by what was thrown", () => {
  it.each<[what: Said, thrown: Error, problem: Problem]>([
    ["SQLite's number, whole", errorOf({ errcode: 1811 }), { is: "sqlite", number: 1811 }],
    [
      "SQLite's number under another's error",
      errorOf({}, errorOf({ errcode: 19 })),
      { is: "sqlite", number: 19 },
    ],
    ["the computer's code for a file", errorOf({ code: "ENOSPC" }), { is: "file", code: "ENOSPC" }],
    [
      "SQLite's number before a code beside it",
      errorOf({ code: "ERR_SQLITE_ERROR", errcode: 11 }),
      { is: "sqlite", number: 11 },
    ],
    ["its name, where it has neither", errorOf({ name: "Gone" }), { is: "other", name: "Gone" }],
    [
      "the name of what's under it",
      errorOf({ name: "Outer" }, errorOf({ name: "Inner" })),
      { is: "other", name: "Inner" },
    ],
    ["no name that's words", errorOf({ name: SECRET }), { is: "other", name: "Error" }],
    ["no code that's words", errorOf({ code: SECRET }), { is: "other", name: "Error" }],
  ])("is %s", (_what, thrown, problem) => {
    // Act
    const found = problemIn(thrown);

    // Assert
    expect(found).toStrictEqual(problem);
  });

  it("has no number where SQLite gave none", () => {
    // Act
    const number = sqliteNumberIn(errorOf({ errcode: "7" }));

    // Assert
    expect(number).toBeNull();
  });
});
