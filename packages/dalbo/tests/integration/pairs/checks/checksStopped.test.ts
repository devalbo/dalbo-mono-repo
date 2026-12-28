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

    it.each(["review", "next-day"])(
      "before %s: tells what had passed and what nobody knows, begins no more, and fails",
      async (before) => {
        // Act
        const { exited, told, lastTwo } = await stoppedInItsTests(before);

        // Assert
        expect(exited).toBe(1);
        expect(lastTwo).toStrictEqual(["property passed", "coverage not-known"]);
        expect(told.at(-1)).toStrictEqual({ is: "ended", passed: false });
        expect(howToldEnded(exited, told)).toStrictEqual({
          is: "failed",
          stage: "tests",
          failed: [],
        });
      },
    );
  },
);
