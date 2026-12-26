import { describe, expect, it } from "vitest";
import { z } from "zod";
import { CHECK_LIST, moonWordSchema } from "#src/daily/checkList.contract.ts";
import { moonStartOf } from "#src/runs/moonStart.ts";

/** How `pnpm check` and `pnpm check:all` start moon (slice-047a, Design 2). */

const typed = (...words: readonly z.input<typeof moonWordSchema>[]) =>
  z.array(moonWordSchema).parse(words);
/** The rows but one command's own scenarios and those no check runs, by the list as it's written. */
const targets = (scenarios: "scenarios" | "scenarios-whole") => {
  const left = new Set([
    "scenarios",
    "scenarios-whole",
    "stress",
    "contract",
    "quick-unit",
    "scenarios-quick",
  ]);
  return CHECK_LIST.filter(({ name }) => name === scenarios || !left.has(name)).map(
    ({ name }) => `:${name}`,
  );
};

describe("pnpm check", () => {
  it("has moon run its checks in the list's order, and leaves the environment as it was", () => {
    // Act
    const start = moonStartOf("check", []);

    // Assert
    expect(start).toEqual({ is: "start", words: ["run", ...targets("scenarios")], testRun: null });
  });

  it("passes what's typed after it on to moon, last", () => {
    // Act
    const start = moonStartOf("check", typed("--force", "--summary", "none"));

    // Assert
    expect(start).toMatchObject({
      words: ["run", ...targets("scenarios"), "--force", "--summary", "none"],
    });
  });

  it("refuses --cached, which is check:all's", () => {
    // Act
    const start = moonStartOf("check", typed("--cached"));

    // Assert
    expect(start).toEqual({
      is: "refused",
      why: "check: --cached is check:all's: pnpm check takes what passed from the cache already",
    });
  });
});

describe("pnpm check:all", () => {
  it("has every task run again, and each scenario on every store", () => {
    // Act
    const start = moonStartOf("check:all", typed("--summary", "none"));

    // Assert
    expect(start).toEqual({
      is: "start",
      words: ["run", ...targets("scenarios-whole"), "--force", "--summary", "none"],
      testRun: "whole",
    });
  });

  it("takes what passed from the cache with --cached, which moon isn't given", () => {
    // Act
    const start = moonStartOf("check:all", typed("--summary", "--cached", "none"));

    // Assert
    expect(start).toEqual({
      is: "start",
      words: ["run", ...targets("scenarios-whole"), "--summary", "none"],
      testRun: "whole",
    });
  });
});
