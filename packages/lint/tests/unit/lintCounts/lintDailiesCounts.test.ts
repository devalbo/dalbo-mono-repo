import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { dailyLintCountsSchema } from "#src/lintCounts/lintCounts.contract.ts";
import { lintDailiesCounts } from "#src/lintCounts/lintDailiesCounts.ts";

/** What lint-dailies found, in the one shape every checker shares (slice-023h). */

const NO_LIST = { needsApproval: false };

const lintCounted = (layoutTotal: z.input<typeof dailyLintCountsSchema>["layoutTotal"]) =>
  lintDailiesCounts(
    dailyLintCountsSchema.parse({
      oxlintVersion: "1.98.0",
      rulesRun: 2,
      design: {
        "unicorn/no-null": { one: 4 },
        "eslint/max-params": { "one/src/deep": 2, "one/bin": 1 },
      },
      layoutTotal,
    }),
  );

describe("lint-dailies' counts", () => {
  it("are each rule in each folder, by its path from the root, and the layout rules as one", () => {
    // Act
    const counts = lintCounted(7);

    // Assert
    expect(counts).toStrictEqual([
      { of: "eslint/max-params", in: "packages/one/bin", many: 1, ...NO_LIST },
      { of: "eslint/max-params", in: "packages/one/src/deep", many: 2, ...NO_LIST },
      { of: "layout", in: ".", many: 7, ...NO_LIST },
      { of: "unicorn/no-null", in: "packages/one", many: 4, ...NO_LIST },
    ]);
  });

  it("have no line for the layout rules where none is broken", () => {
    // Act
    const counts = lintCounted(0);

    // Assert
    expect(counts.map(({ of }) => of)).not.toContain("layout");
  });
});
