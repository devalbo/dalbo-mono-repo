import { describe, expect, it } from "vitest";
import { DAILY_RULES } from "../../../../src/daily/lintCounts/dailyRules.ts";
import { lintCountsOf } from "../../../../src/daily/lintCounts/lintCounts.ts";

/** What a day keeps of oxlint's report (slice-023b). */

const oxlintPackage = { name: "oxlint", version: "1.98.0" };
const warned = (code: unknown, filename: unknown) => ({ code, filename, severity: "warning" });
const report = (...diagnostics: readonly unknown[]) => ({
  number_of_rules: DAILY_RULES.length,
  number_of_files: 3,
  diagnostics,
});
const counted = (...diagnostics: readonly unknown[]) =>
  lintCountsOf({ oxlintPackage, report: report(...diagnostics) });

const PARAMS = "eslint(max-params)";

describe("the day's lint counts", () => {
  it("are none, with oxlint's version and how many rules it ran, where nothing was found", () => {
    expect(counted()).toEqual({
      oxlintVersion: "1.98.0",
      rulesRun: DAILY_RULES.length,
      design: {},
      layoutTotal: 0,
    });
  });

  it("have a design rule by folder, and every layout rule's as one number", () => {
    const { design, layoutTotal } = counted(
      warned(PARAMS, "packages/dalbo/src/cli/a.ts"),
      warned(PARAMS, "packages/dalbo/src/cli/deep/b.ts"),
      warned(PARAMS, "packages/dalbo/src/index.ts"),
      warned("eslint(curly)", "packages/dalbo/src/cli/a.ts"),
      warned("import(group-exports)", "packages/facts/src/a.ts"),
    );
    expect(design).toEqual({ "eslint/max-params": { "dalbo/src": 1, "dalbo/src/cli": 2 } });
    expect(layoutTotal).toBe(2);
  });

  it("take a folder as the contract has it: src's own folders, and no other's", () => {
    const { design } = counted(
      ...["bin/a.ts", "shared-test/deep/a.ts", "tests/unit/deep/a.test.ts", "vitest.config.ts"].map(
        (path) => warned(PARAMS, `packages/facts/${path}`),
      ),
    );
    expect(design).toEqual({
      "eslint/max-params": { facts: 1, "facts/bin": 1, "facts/shared-test": 1, "facts/tests": 1 },
    });
  });

  it("have every key in byte order, whichever came first", () => {
    const { design } = counted(
      warned("vitest(max-expects)", "packages/facts/tests/a.test.ts"),
      warned("react-hooks(exhaustive-deps)", "packages/facts/src/a.ts"),
      warned(PARAMS, "packages/facts/src/b/a.ts"),
      warned(PARAMS, "packages/facts/src/B/a.ts"),
      warned("complexity(complexity)", "packages/facts/src/a.ts"),
    );
    expect(Object.keys(design)).toEqual([
      "complexity/complexity",
      "eslint/max-params",
      "react/exhaustive-deps",
      "vitest/max-expects",
    ]);
    expect(Object.keys(Object.values(design)[1] ?? {})).toEqual(["facts/src/B", "facts/src/b"]);
  });
});

describe("what can't be counted is refused", () => {
  it.each([
    [
      "a rule not on the list",
      report(warned("eslint(no-undef)", "packages/a/src/a.ts")),
      "no-undef",
    ],
    ["a file it couldn't parse", report(warned("", "packages/a/src/a.ts")), "isn't on the"],
    ["a file outside the packages", report(warned(PARAMS, "archive/a.ts")), "not in a package"],
    ["a folder the contract hasn't", report(warned(PARAMS, "packages/a/skills/a.ts")), "pattern"],
    ["a rule too few, as without types", { ...report(), number_of_rules: 300 }, "ran 300 rules"],
    ["no file read", { ...report(), number_of_files: 0 }, "read no file"],
    ["a report with no warnings in it", { number_of_rules: DAILY_RULES.length }, "diagnostics"],
  ])("%s", (_what, given, why) => {
    expect(() => lintCountsOf({ oxlintPackage, report: given })).toThrow(why);
  });
});
