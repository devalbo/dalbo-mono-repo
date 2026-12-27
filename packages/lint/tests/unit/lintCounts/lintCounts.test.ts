import type { DeepReadonly } from "dalbo-brands";
import { fileTextSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { DAILY_RULES } from "#src/lintCounts/dailyRules.ts";
import { findsIn, lintCountsOf } from "#src/lintCounts/lintCounts.ts";
import { printed, warned } from "#tests/helpers/lintOutput.ts";

/** What a day keeps of oxlint's report (slice-023b). */

const PARAMS = "eslint(max-params)";
const RULES = DAILY_RULES.length;
const oxlintPackage = fileTextSchema.parse('{ "name": "oxlint", "version": "1.98.0" }');
const counted = (...said: readonly DeepReadonly<ReturnType<typeof warned>>[]) =>
  lintCountsOf({ oxlintPackage, report: printed(said, 3, RULES) });

describe("the day's lint counts", () => {
  it("are none, with oxlint's version and how many rules it ran, where nothing was found", () => {
    // Act
    const counts = counted();

    // Assert
    expect(counts).toStrictEqual({
      oxlintVersion: "1.98.0",
      rulesRun: DAILY_RULES.length,
      design: {},
      layoutTotal: 0,
    });
  });

  it("have a design rule by folder, and every layout rule's as one number", () => {
    // Act
    const { design, layoutTotal } = counted(
      warned(PARAMS, "packages/dalbo/src/cli/a.ts"),
      warned(PARAMS, "packages/dalbo/src/cli/deep/b.ts"),
      warned(PARAMS, "packages/dalbo/src/index.ts"),
      warned("eslint(curly)", "packages/dalbo/src/cli/a.ts"),
      warned("import(group-exports)", "packages/facts/src/a.ts"),
    );

    // Assert
    expect(design).toStrictEqual({ "eslint/max-params": { "dalbo/src": 1, "dalbo/src/cli": 2 } });
    expect(layoutTotal).toBe(2);
  });
});

describe("the day's lint counts, by folder and in order", () => {
  it("take a folder as the contract has it: src's own folders, and no other's", () => {
    // Act
    const { design } = counted(
      ...["bin/a.ts", "shared-test/deep/a.ts", "tests/unit/deep/a.test.ts", "vitest.config.ts"].map(
        (path) => warned(PARAMS, `packages/facts/${path}`),
      ),
    );

    // Assert
    expect(design).toStrictEqual({
      "eslint/max-params": { facts: 1, "facts/bin": 1, "facts/shared-test": 1, "facts/tests": 1 },
    });
  });

  it("have every key in byte order, whichever came first", () => {
    // Act
    const { design } = counted(
      warned("vitest(max-expects)", "packages/facts/tests/a.test.ts"),
      warned("react-hooks(exhaustive-deps)", "packages/facts/src/a.ts"),
      warned(PARAMS, "packages/facts/src/b/a.ts"),
      warned(PARAMS, "packages/facts/src/B/a.ts"),
      warned("complexity(complexity)", "packages/facts/src/a.ts"),
    );

    // Assert
    expect(Object.keys(design)).toStrictEqual([
      "complexity/complexity",
      "eslint/max-params",
      "react/exhaustive-deps",
      "vitest/max-expects",
    ]);
    expect(Object.keys(Object.values(design)[1] ?? {})).toStrictEqual([
      "facts/src/B",
      "facts/src/b",
    ]);
  });
});

describe("what can't be counted is refused", () => {
  it.each([
    [
      "a rule not on the list",
      printed([warned("eslint(no-undef)", "packages/a/src/a.ts")], 3, RULES),
      "no-undef",
    ],
    [
      "a file it couldn't parse",
      printed([warned("", "packages/a/src/a.ts")], 3, RULES),
      "isn't on the",
    ],
    [
      "a file outside the packages",
      printed([warned(PARAMS, "archive/a.ts")], 3, RULES),
      "not in a package",
    ],
    [
      "a folder the contract hasn't",
      printed([warned(PARAMS, "packages/a/skills/a.ts")], 3, RULES),
      "pattern",
    ],
    ["a rule too few, as without types", printed([], 3, 300), "ran 300 rules"],
    ["no file read", printed([], 0, RULES), "read no file"],
    [
      "a report with no warnings in it",
      printed(JSON.stringify({ number_of_rules: RULES })),
      "diagnostics",
    ],
  ])("%s", (_what, report, why) => {
    // Act
    const counting = () => lintCountsOf({ oxlintPackage, report });

    // Assert
    expect(counting).toThrow(why);
  });
});

describe("each find", () => {
  it("is its rule, which kind it is, its file, its line, and where in it, the first where none is said", () => {
    // Arrange
    const report = printed(
      [warned(PARAMS, "packages/a/src/a.ts", 7), warned("eslint(curly)", "packages/a/src/b.ts")],
      3,
      RULES,
    );

    // Act
    const finds = findsIn(report);

    // Assert
    expect(finds).toStrictEqual([
      { rule: "eslint/max-params", mark: "design", file: "packages/a/src/a.ts", line: 7, at: 0 },
      { rule: "eslint/curly", mark: "layout", file: "packages/a/src/b.ts", line: 1, at: 0 },
    ]);
  });
});
