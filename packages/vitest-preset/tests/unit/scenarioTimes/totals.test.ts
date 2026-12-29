import { stepWords } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  commandRunSchema,
  commandTotals,
  stepTakenSchema,
  stepTotals,
} from "#src/scenarioTimes/totals.ts";

/** Each command and each step over a whole run (slice-031i, Design 6). */

describe("each command over a run", () => {
  it("has how often, how long, and how much of it setting up, the longest first", () => {
    // Arrange
    const runs = z.array(commandRunSchema).parse([
      { command: "slices", ms: 30, isInSettingUp: false },
      { command: "init", ms: 100, isInSettingUp: true },
      { command: "init", ms: 50, isInSettingUp: false },
    ]);

    // Act
    const totals = commandTotals(runs);

    // Assert
    expect(totals).toStrictEqual([
      { command: "init", times: 2, ms: 150, inSettingUp: { times: 1, ms: 100 } },
      { command: "slices", times: 1, ms: 30, inSettingUp: { times: 0, ms: 0 } },
    ]);
  });
});

describe("each step over a run", () => {
  it("has how often and how long, the longest first", () => {
    // Arrange
    const taken = z.array(stepTakenSchema).parse([
      { step: "I run it", ms: 5 },
      { step: "a store", ms: 20 },
      { step: "I run it", ms: 6 },
    ]);

    // Act
    const totals = stepTotals(taken);

    // Assert
    expect(totals).toStrictEqual([
      { step: "a store", times: 1, ms: 20 },
      { step: "I run it", times: 2, ms: 11 },
    ]);
  });
});

describe("a step's words", () => {
  it.each([
    ['a slice named "one" is owned by "cl-rv1"', 'a slice named "…" is owned by "…"'],
    ['it says ""', 'it says "…"'],
    ['it starts with "--title "A part""', 'it starts with "…"'],
    ['"one"\'s owner, and "two"', '"…"\'s owner, and "…"'],
    ["it exits 12, after 3 tries", "it exits N, after N tries"],
    ['a file "v2.json" of 40 lines', 'a file "…" of N lines'],
    ["I run it", "I run it"],
  ])("are the same whatever it's given: %s", (written, words) => {
    // Act
    const said = stepWords(written);

    // Assert
    expect(said).toBe(words);
  });
});
