import { describe, expect, it } from "vitest";
import { z } from "zod";
import { CHECK_LIST, moonWordSchema } from "#src/daily/checkList.contract.ts";
import { underReviewSchema } from "#src/daily/checkWords.contract.ts";
import { moonStartOf } from "#src/runs/moonStart.ts";

/** How `pnpm check` and `pnpm check:all` start moon, once a stage (slice-047a, Design 2; slice-047b, Design 3). */

const typed = (...words: readonly z.input<typeof moonWordSchema>[]) =>
  z.array(moonWordSchema).parse(words);
const GOES_ON = ["exec", "--on-failure", "continue"];
const STOPS = ["exec", "--on-failure", "bail"];
const TESTS = [":coverage", ":integration", ":property"];
/** Every row that runs no program of dalbo's, by the list as it's written. */
const STATIC = CHECK_LIST.filter(({ underReview }) => underReview !== "running-program").map(
  ({ name }) => `:${name}`,
);

describe("pnpm check", () => {
  it("has moon run each stage's checks past a failure, and leaves the environment as it was", () => {
    // Act
    const start = moonStartOf("check", [], []);

    // Assert
    expect(start).toMatchObject({
      is: "start",
      words: {
        static: [...GOES_ON, ...STATIC],
        tests: [...GOES_ON, ...TESTS, ":scenarios"],
      },
      stopsAtFirst: false,
      testRun: null,
    });
  });

  it("passes what's typed after it on to moon in both stages, last", () => {
    // Act
    const start = moonStartOf("check", typed("--force", "--summary", "none"), []);

    // Assert
    expect(start).toMatchObject({
      words: {
        static: [...GOES_ON, ...STATIC, "--force", "--summary", "none"],
        tests: [...GOES_ON, ...TESTS, ":scenarios", "--force", "--summary", "none"],
      },
    });
  });
});

describe("pnpm check, given a word of ours", () => {
  it("refuses --cached, which is check:all's", () => {
    // Act
    const start = moonStartOf("check", typed("--cached"), []);

    // Assert
    expect(start).toStrictEqual({
      is: "refused",
      why: "check: --cached is check:all's: pnpm check takes what passed from the cache already",
    });
  });

  it("stops at the first failure in either stage where that's typed, which moon isn't given", () => {
    // Act
    const start = moonStartOf("check", typed("--stop-at-first-failure", "--force"), []);

    // Assert
    expect(start).toMatchObject({
      words: {
        static: [...STOPS, ...STATIC, "--force"],
        tests: [...STOPS, ...TESTS, ":scenarios", "--force"],
      },
      stopsAtFirst: true,
    });
  });
});

describe("pnpm check, narrowed to what's under review", () => {
  it("starts only the checks of it, and says which each stage has", () => {
    // Act
    const start = moonStartOf("check", [], [underReviewSchema.parse("change-itself")]);

    // Assert
    expect(start).toMatchObject({
      runs: { static: ["lists-held", "commit-messages"], tests: [] },
      words: { static: [...GOES_ON, ":lists-held", ":commit-messages"] },
    });
  });
});

describe("pnpm check:all", () => {
  it("has every task of both stages run again, and each scenario on every store", () => {
    // Act
    const start = moonStartOf("check:all", typed("--summary", "none"), []);

    // Assert
    expect(start).toMatchObject({
      is: "start",
      words: {
        static: [...GOES_ON, ...STATIC, "--force", "--summary", "none"],
        tests: [...GOES_ON, ...TESTS, ":scenarios-whole", "--force", "--summary", "none"],
      },
      stopsAtFirst: false,
      testRun: "whole",
    });
  });

  it("takes what passed from the cache with --cached, which moon isn't given", () => {
    // Act
    const start = moonStartOf(
      "check:all",
      typed("--summary", "--cached", "none", "--stop-at-first-failure"),
      [],
    );

    // Assert
    expect(start).toMatchObject({
      is: "start",
      words: {
        static: [...STOPS, ...STATIC, "--summary", "none"],
        tests: [...STOPS, ...TESTS, ":scenarios-whole", "--summary", "none"],
      },
      stopsAtFirst: true,
      testRun: "whole",
    });
  });
});
