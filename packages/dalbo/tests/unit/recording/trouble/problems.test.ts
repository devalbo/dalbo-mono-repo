import type { shownWordsSchema } from "dalbo-brands";
import type { z } from "zod";
import { describe, expect, it } from "vitest";
import { type FaultFound, problemSaid, storesAtFault } from "#src/recording/trouble/problems.ts";
import { storeProblemSchema } from "dalbo-store-interface";

/** What was wrong in a store, and its words: dalbo's own, never the error's (slice-033d, Design 3). */

type Said = z.input<typeof shownWordsSchema>;
type Problem = z.input<typeof storeProblemSchema>;
type Stores = FaultFound["stores"];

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
    [{ is: "other", name: "TypeError" }, "an error named TypeError"],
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
