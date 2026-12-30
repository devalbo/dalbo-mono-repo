import { describe, expect, it } from "vitest";
import { DAILY_RUNS } from "#src/daily/checksOf.ts";
import { OWN_FOLDERS, ownFolderOf } from "#src/preset.ts";
import { testReportSchema } from "#src/reports.ts";
import { KIND_OF_RUN, testTypeSchema, vitestRunSchema } from "#src/tags/kinds.contract.ts";

/** The two lists, a test's kind and the run it's in, and what's made from them (slice-047g, Design 6). */

describe("the kinds of test and the runs of Vitest", () => {
  it("are apart: a scenario is an integration test, in a run of its own", () => {
    // Act
    const kinds = vitestRunSchema.options.map((run) => KIND_OF_RUN[run]);

    // Assert
    expect(KIND_OF_RUN.scenarios).toBe("integration");
    expect(testTypeSchema.options).toStrictEqual(expect.arrayContaining(kinds));
    expect(testTypeSchema.safeParse("scenarios").success).toBe(false);
  });

  it("have a report for each run, and the daily has every run", () => {
    // Act
    const runs = vitestRunSchema.options;

    // Assert
    expect(testReportSchema.options).toStrictEqual(expect.arrayContaining(runs));
    expect(DAILY_RUNS).toStrictEqual(runs);
  });

  it("have a folder for each kind that's run apart from unit", () => {
    // Act
    const folder = ownFolderOf("integration");

    // Assert
    expect(folder).toBe("tests/integration");
    expect(OWN_FOLDERS).toStrictEqual(["tests/property", "tests/integration"]);
  });
});
