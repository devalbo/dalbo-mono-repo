import { type NotForThisRun, TAG_GROUPS, testInRunSchema } from "dalbo-vitest-preset";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { STORE_SETS } from "#tests/helpers/sets/sets.contract.ts";
import {
  SCENARIO_PROJECTS,
  scenarioNotForThisRun,
  stressNotForThisRun,
} from "#tests/helpers/sets/which/notForThisRun.ts";
import { setsFor } from "#tests/helpers/sets/which/setsFor.ts";

/** Which scenarios and stress cases a run doesn't do, by what's written beside them (slice-040b, Designs 4 and 6). */

type Asked = Pick<z.input<typeof testInRunSchema>, "project" | "tags">;
const asked = (notFor: NotForThisRun, given: Asked) =>
  notFor(testInRunSchema.parse({ file: "init.feature", test: "a scenario", ...given }));

const testRuns: readonly Parameters<typeof setsFor>[1][] = ["check", "quick", "whole", "daily"];

describe("a scenario", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(testRuns)(
    "is for just the projects that setsFor gives it, by each tag, in a %s run",
    (run) => {
      // Arrange
      vi.stubEnv("DALBO_TEST_RUN", run);
      const setups = TAG_GROUPS["store-setup"].options;

      // Act
      const done = setups.map((setup) =>
        STORE_SETS.filter(
          (set) =>
            asked(scenarioNotForThisRun, {
              project: SCENARIO_PROJECTS[set],
              tags: ["slice:031d", `store-setup:${setup}`],
            }) === null,
        ),
      );

      // Assert
      expect(done).toStrictEqual(
        setups.map((setup) => STORE_SETS.filter((set) => setsFor(setup, run).has(set))),
      );
    },
  );
});

describe("a scenario that nothing is written beside, or of no such project", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is for all together in a check, and for each store in a whole run", () => {
    // Arrange
    const alone = { project: "scenarios-on-evolu-store", tags: [] };

    // Act
    vi.stubEnv("DALBO_TEST_RUN", "check");
    const inACheck = asked(scenarioNotForThisRun, alone);
    vi.stubEnv("DALBO_TEST_RUN", "whole");
    const inAWhole = asked(scenarioNotForThisRun, alone);

    // Assert
    expect([inACheck, inAWhole]).toStrictEqual(["store-setup", null]);
  });

  it("is refused in a project that's none of the scenarios'", () => {
    // Act, Assert
    expect(() => asked(scenarioNotForThisRun, { project: "unit", tags: [] })).toThrow(
      "unit is no project of the scenarios'",
    );
  });
});

describe("a stress case", () => {
  it.each([
    ["stress-on-sqlite-store", "store-setup"],
    ["stress-on-jsonl-fs-store", "store-setup"],
    ["stress-on-full-sqlite-store", "store-setup"],
    ["stress-on-evolu-store", null],
    ["stress-on-all-together", null],
    ["stress-on-full-all-together", null],
  ])("about Evolu, in %s, is answered %j", (project, written) => {
    // Act, Assert
    expect(asked(stressNotForThisRun, { project, tags: ["store-setup:with-evolu"] })).toBe(written);
  });

  it("about no store of its own is for every project", () => {
    // Act, Assert
    expect(
      asked(stressNotForThisRun, { project: "stress-on-sqlite-store", tags: ["slice:031e"] }),
    ).toBeNull();
  });
});
