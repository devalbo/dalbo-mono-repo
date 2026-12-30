import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { A, ranOver } from "./given.ts";

/** `part-rules` whole, its two rules in one report (slice-062e, Design 6), over a made-up repo and the real lint. */

const NAMES_ONE = 'if (store === "sqlite") a();';

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe("part-rules, of a store's name", () => {
  it("passes where only what's let by names one", async () => {
    // Act, Assert
    await expect(ranOver({ [A]: "" })).resolves.toMatchObject({ exit: 0 });
  });

  it.each([A, "packages/dalbo/bin/other.ts"])("fails one in %s", async (file) => {
    // Act
    const report = await ranOver({ [file]: NAMES_ONE });

    // Assert
    expect(report.exit).toBe(1);
    expect(report.counts).toStrictEqual([
      { of: "store-named", in: file, many: 1, needsApproval: false },
    ]);
  });

  it.each(["packages/facts/src/a.ts", "packages/dalbo/tests/unit/a.test.ts"])(
    "lets one be in %s, which isn't held",
    async (file) => {
      // Act, Assert
      await expect(ranOver({ [file]: NAMES_ONE })).resolves.toMatchObject({ exit: 0 });
    },
  );

  it("says it beside a package that the part may not use, each counted", async () => {
    // Act
    const report = await ranOver({ [A]: `import "dalbo-store-json";\n${NAMES_ONE}` });

    // Assert
    expect(report.exit).toBe(1);
    expect(report.lines.filter((line) => line.includes(`${A}:`))).toHaveLength(2);
    expect(report.counts.map(({ of }) => String(of)).toSorted()).toStrictEqual([
      "dalbo-store-json",
      "store-named",
    ]);
  });
});
