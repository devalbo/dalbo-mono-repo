import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { checksOfferedSchema } from "#src/commands/check/dalboCheck.contract.ts";
import { howToldEnded } from "#src/commands/check/howItEnded.ts";
import { PARTED, programRan } from "#tests/helpers/across/checks/checksProgram.ts";

/**
 * This repo's own program for its checks and dalbo, which meet in a file alone (slice-003a4, Design 2): what the one tells is what the other reads.
 * moon and git are ones that stand in, and it's inside a run already, so nothing is put in this computer's record.
 */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe(
  "this repo's program for its checks, as dalbo reads it",
  { tags: ["joins:checks-program+dalbo-check"] },
  () => {
    it.each([
      { typed: ["--before", "review"], partial: false },
      { typed: ["--before", "main"], partial: false },
      { typed: ["--before", "next-day"], partial: false },
      { typed: ["--before", "review", "--reviewing", "source-code"], partial: true },
      { typed: ["--before", "review", "--reviewing", "running-program"], partial: true },
    ])("tells a pass of $typed, whole or in part", async ({ typed, partial }) => {
      // Act
      const { exited, told } = await programRan("nothing", ...typed);

      // Assert
      expect(exited).toBe(0);
      expect(howToldEnded(exited, told)).toStrictEqual({ is: "passed", partial });
    });

    it.each([
      { fails: "lint", stage: "static" },
      { fails: "coverage", stage: "tests" },
    ])("tells the stage and the check that failed: $fails", async ({ fails, stage }) => {
      // Act
      const { exited, told } = await programRan(fails, "--before", "review");

      // Assert
      expect(exited).toBe(1);
      expect(howToldEnded(exited, told)).toStrictEqual({ is: "failed", stage, failed: [fails] });
    });

    it.each([
      { before: "review", kept: ["moon-static.json", "moon-tests.json"] },
      { before: "next-day", kept: ["moon-stress.json", "moon-tests.json"] },
    ])("leaves moon's own reports beside what it tells, before $before", async (given) => {
      // Act
      const { reports } = await programRan("nothing", "--before", given.before);

      // Assert
      expect(reports).toStrictEqual(given.kept);
    });
  },
);

describe(
  "this repo's program for its checks, with nothing that fails",
  { tags: ["joins:checks-program+dalbo-check"] },
  () => {
    it("tells that nothing has changed, since which commit, and leaves dalbo to say it", async () => {
      // Act
      const { exited, told, stdout } = await programRan("nothing", "--before", "next-edit");

      // Assert
      expect({ exited, stdout }).toStrictEqual({ exited: 0, stdout: "" });
      expect(howToldEnded(exited, told)).toStrictEqual({ is: "nothing-changed", sameAs: PARTED });
    });

    it("can't look from a branch that isn't there, and never tells that nothing has changed", async () => {
      // Act
      const { exited, told } = await programRan(
        "nothing",
        "--before",
        "next-edit",
        "--base",
        "gone",
      );

      // Assert
      expect({ exited, told }).toStrictEqual({ exited: 2, told: [] });
    });

    it("offers what dalbo can read, and tells nothing of a run it refuses", async () => {
      // Act
      const offers = await programRan("nothing", "--offers");
      const refused = await programRan("nothing", "--before", "lunch");

      // Assert
      expect(checksOfferedSchema.parse(JSON.parse(offers.stdout)).unlessTyped).toBe("next-edit");
      expect([refused.exited, refused.told]).toStrictEqual([2, []]);
    });
  },
);
