import type { shownWordsSchema } from "dalbo-brands";
import type { z } from "zod";
import { describe, expect, it } from "vitest";
import {
  type FaultFound,
  KEPT_CHANGING,
  problemIn,
  problemSaid,
  sqliteNumberIn,
  storesAtFault,
} from "#src/recording/trouble/problems.ts";
import { storeProblemSchema } from "#src/recording/trouble/trouble.contract.ts";

/** What was wrong in a store, and its words: dalbo's own, never the error's (slice-033d, Design 3). */

type Said = z.input<typeof shownWordsSchema>;
type Problem = z.input<typeof storeProblemSchema>;
type Stores = FaultFound["stores"];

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
    expect(problemSaid(found)).not.toContain(SECRET);
  });

  it("has no number where SQLite gave none", () => {
    // Act
    const number = sqliteNumberIn(errorOf({ errcode: "7" }));

    // Assert
    expect(number).toBeNull();
  });
});

describe("a problem's words", () => {
  it.each<[problem: Problem, said: Said]>([
    [{ is: "sqlite", number: 1811 }, "SQLite error 1811: a trigger refused the row"],
    [{ is: "sqlite", number: 2067 }, "SQLite error 2067: one of its rules refused the row"],
    [{ is: "sqlite", number: 26 }, "SQLite error 26: it isn't a SQLite database"],
    [{ is: "sqlite", number: 999 }, "SQLite error 999"],
    [{ is: "sqlite", number: 256 }, "SQLite error 256"],
    [{ is: "file", code: "EACCES" }, "file error EACCES: it isn't allowed"],
    [{ is: "file", code: "EXDEV" }, "file error EXDEV"],
    [
      { is: "log-line", log: "store/slices.log.jsonl", line: 12 },
      "line 12 of store/slices.log.jsonl is no fact",
    ],
    [{ is: "differ", facts: 1 }, "1 fact differs"],
    [{ is: "differ", facts: 3 }, "3 facts differ"],
    [KEPT_CHANGING, "an error named KeptChanging"],
  ])("are, for %j, %s", (problem, said) => {
    // Act, Assert
    expect(problemSaid(storeProblemSchema.parse(problem))).toBe(said);
  });
});

describe("the stores a difference is put down to", () => {
  const TRIO: Stores = ["sqlite", "evolu", "jsonl-fs"];
  it.each<[what: Said, odd: Stores, compared: Stores, found: Stores]>([
    ["the one the rest agree without", ["jsonl-fs"], TRIO, ["jsonl-fs"]],
    ["all, where two are without it", ["jsonl-fs", "evolu"], TRIO, TRIO],
    ["both of a pair, as neither can be told", ["evolu"], ["sqlite", "evolu"], ["sqlite", "evolu"]],
  ])("are %s", (_what, odd, compared, found) => {
    // Act
    const stores = storesAtFault(new Set(odd), compared);

    // Assert
    expect(stores).toStrictEqual(found);
  });
});
