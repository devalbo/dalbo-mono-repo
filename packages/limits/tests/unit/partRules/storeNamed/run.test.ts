import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { A, ranOver } from "./given.ts";

/** `part-rules` whole, its two rules in one report (slice-062e, Design 6), over a made-up repo and the real lint. */

const NAMES_ONE = 'if (store === "sqlite") a();';

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe("part-rules, of a store's name", () => {
  it("passes where only what's let by names one", () => {
    // Act, Assert
    expect(ranOver({ [A]: "" }).exit).toBe(0);
  });

  it.each([A, "packages/dalbo/bin/other.ts"])("fails one in %s", (file) => {
    // Act
    const report = ranOver({ [file]: NAMES_ONE });

    // Assert
    expect(report.exit).toBe(1);
    expect(report.counts).toStrictEqual([
      { of: "store-named", in: file, many: 1, needsApproval: false },
    ]);
  });

  it.each(["packages/facts/src/a.ts", "packages/dalbo/tests/unit/a.test.ts"])(
    "lets one be in %s, which isn't held",
    (file) => {
      // Act, Assert
      expect(ranOver({ [file]: NAMES_ONE }).exit).toBe(0);
    },
  );

  it("says it beside a package that the part may not use, each counted", () => {
    // Act
    const report = ranOver({ [A]: `import "dalbo-store-json";\n${NAMES_ONE}` });

    // Assert
    expect(report.exit).toBe(1);
    expect(report.lines.filter((line) => line.includes(`${A}:`))).toHaveLength(2);
    expect(report.counts.map(({ of }) => String(of)).toSorted()).toStrictEqual([
      "dalbo-store-json",
      "store-named",
    ]);
  });
});
