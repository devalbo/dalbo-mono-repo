import { checkRunSchema, suiteStartingSchema } from "dalbo-shared-dalbo-folder";
import { describe, expect, it } from "vitest";
import { type SaidTidied, tidiedLines } from "#src/pool/tidied.ts";

/** What `pnpm workers:tidy` says (slice-031h2, Design 7). */

const { command, pid, purpose, who } = checkRunSchema.shape;
const { package: name, tests } = suiteStartingSchema.shape;
const SUITE = { package: name.parse("dalbo"), tests: tests.parse("unit"), pid: pid.parse(7) };
const CHECK = command.parse("check");

const OF_A_CLANKER: SaidTidied = {
  run: { who: who.parse("cl-rv1"), command: CHECK, purpose: purpose.parse("a trial") },
  suite: SUITE,
  freed: [1, 2],
};
const OF_NOBODY_KNOWN: SaidTidied = {
  run: { who: null, command: CHECK, purpose: null },
  suite: SUITE,
  freed: [3],
};

describe("what tidying says", () => {
  it("is whose each was, what for, and how many workers are free again", () => {
    // Act, Assert
    expect(tidiedLines([OF_A_CLANKER, OF_NOBODY_KNOWN])).toStrictEqual([
      "workers:tidy: dalbo:unit, process 7, in cl-rv1's check, for a trial, was abandoned: 2 workers free again",
      "workers:tidy: dalbo:unit, process 7, in somebody's check, was abandoned: 1 worker free again",
    ]);
  });

  it("is that nothing is, where nothing is", () => {
    // Act, Assert
    expect(tidiedLines([])).toStrictEqual(["workers:tidy: nothing is abandoned"]);
  });
});
