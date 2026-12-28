import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { afterEach, describe, expect, it, vi } from "vitest";
import { howToldEnded } from "#src/commands/check/howItEnded.ts";
import { stoppedInItsTests } from "#tests/helpers/across/checks/checksStopped.ts";

/** A run of this repo's checks that's stopped, as dalbo reads it (slice-003a4, Designs 2 and 13): it's no pass, and it says which had passed. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe(
  "this repo's checks, stopped as the tests run",
  { tags: ["joins:checks-program+dalbo-check"] },
  () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it.each([
      { before: "review", starts: 2 },
      { before: "next-day", starts: 1 },
    ])(
      "before $before: tells what had passed and what nobody knows, begins no more, and fails",
      async ({ before, starts }) => {
        // Act
        const stopped = await stoppedInItsTests({ before, waitsAt: "coverage", endsWell: "no" });

        // Assert
        const { exited, told, lastTwo, moonStarts } = stopped;
        expect(exited).toBe(1);
        expect(lastTwo).toStrictEqual(["property passed", "coverage not-known"]);
        expect(moonStarts).toHaveLength(starts);
        expect(told.at(-1)).toStrictEqual({ is: "ended", passed: false });
        expect(howToldEnded(exited, told)).toStrictEqual({
          is: "failed",
          stage: "tests",
          failed: [],
        });
      },
    );

    it.each([
      { before: "review", waitsAt: "coverage" },
      { before: "next-day", waitsAt: "coverage" },
      { before: "next-day", waitsAt: "stress" },
    ])(
      "before $before, at $waitsAt: is no pass, though all that had begun passed as the stop came",
      async ({ before, waitsAt }) => {
        // Act
        const stopped = await stoppedInItsTests({ before, waitsAt, endsWell: "yes" });

        // Assert
        const { exited, told, lastTwo } = stopped;
        expect(lastTwo).toStrictEqual(["property passed", "coverage passed"]);
        expect([exited, told.at(-1)]).toStrictEqual([1, { is: "ended", passed: false }]);
      },
    );
  },
);
