import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { howToldEnded } from "#src/commands/check/howItEnded.ts";
import { programRanBy, resultsOf } from "#tests/helpers/across/checks/checksProgram.ts";

/** This repo's daily where a kind of test fails, as dalbo reads it (slices 031e and 003a4): it's never a pass, and no other kind goes without its run for it. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const DAILY = ["--before", "next-day"];

describe(
  "this repo's daily, with a kind that fails",
  { tags: ["joins:checks-program+dalbo-check"] },
  () => {
    it.each(["coverage", "stress"])("fails, and names it: %s", async (fails) => {
      // Act
      const { exited, told } = await programRanBy({ fails, lost: "nothing" }, ...DAILY);

      // Assert
      expect(exited).toBe(1);
      expect(howToldEnded(exited, told)).toStrictEqual({
        is: "failed",
        stage: "tests",
        failed: [fails],
      });
    });

    it("runs every other kind all the same, afresh, and stress by itself after them", async () => {
      // Act
      const { moonGiven } = await programRanBy({ fails: "coverage", lost: "nothing" }, ...DAILY);

      // Assert
      const how = ["exec", "--on-failure", "continue", "--force", "--summary", "normal"];
      expect(moonGiven).toStrictEqual([
        [...how, ":coverage", ":property", ":integration", ":scenarios-whole", ":end-to-end"],
        [...how, ":stress"],
      ]);
    });

    it("tells nothing of a kind whose report was lost, and no other's in its place", async () => {
      // Act
      const { exited, told } = await programRanBy({ fails: "nothing", lost: "stress" }, ...DAILY);

      // Assert
      expect(resultsOf(told).map(({ check }) => check)).toStrictEqual([
        "coverage",
        "property",
        "integration",
        "scenarios-whole",
        "end-to-end",
      ]);
      expect([exited, told.at(-1)]).toStrictEqual([1, { is: "ended", passed: false }]);
    });
  },
);
