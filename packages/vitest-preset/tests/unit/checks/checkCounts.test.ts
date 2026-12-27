import { describe, expect, it } from "vitest";
import {
  deadCodeCounts,
  lintDailiesCounts,
  testsKeptCounts,
  testTagsCounts,
} from "#src/checks/checkCounts.ts";
import { deadCodeDailySchema } from "#src/daily/deadCode/deadCode.contract.ts";
import { dailyLintCountsSchema } from "#src/daily/lintCounts/lintCounts.contract.ts";
import { landingTestsSchema } from "#src/daily/testsKept/testsKept.contract.ts";
import { notOnceQuick } from "#src/quick/notOnceQuick.ts";
import { tagFaults } from "#src/tags/faults.ts";
import { tagsReport } from "#src/tags/report.ts";
import { carrying, commandsOf, filesOf } from "#tests/helpers/tagged.ts";

/** What those with a shape of their own give in the one every checker shares (src/checks/checkCounts.ts). */

const NO_LIST = { needsApproval: false };

const lintCounted = (layoutTotal: unknown) =>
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

describe("dead-code's counts", () => {
  it("are each kind in each file, those only a test uses by themselves", () => {
    // Arrange
    const [file, foundBy] = ["src/a.ts", "everything"];
    const daily = deadCodeDailySchema.parse({
      knipVersion: "6.57.0",
      found: [
        { kind: "export", file, name: "one", foundBy },
        { kind: "export", file, name: "two", foundBy },
        { kind: "export", file, name: "three", foundBy: "production" },
        { kind: "file", file: "src/b.ts", name: null, foundBy },
      ],
    });

    // Act
    const counts = deadCodeCounts(daily);

    // Assert
    expect(counts).toStrictEqual([
      { of: "export", in: file, many: 2, ...NO_LIST },
      { of: "file", in: "src/b.ts", many: 1, ...NO_LIST },
      { of: "production/export", in: file, many: 1, ...NO_LIST },
    ]);
  });
});

describe("tests-kept's counts", () => {
  it("are each level and first run in each place", () => {
    // Arrange
    const landing = landingTestsSchema.parse({
      format: 1,
      commit: "a".repeat(40),
      before: null,
      counts: [
        { place: "packages/one", type: "unit", runs: "check+", many: 3 },
        { place: "docs/dalbo/features", type: "integration", runs: "quick+", many: 2 },
      ],
      compared: { gone: [], moved: 0, added: 5, weaker: [], fewer: [] },
    });

    // Act
    const counts = testsKeptCounts(landing);

    // Assert
    expect(counts).toStrictEqual([
      { of: "integration/quick+", in: "docs/dalbo/features", many: 2, ...NO_LIST },
      { of: "unit/check+", in: "packages/one", many: 3, ...NO_LIST },
    ]);
  });
});

const COMMANDS = commandsOf("poll", "owed");
const FEATURE = "docs/dalbo/features/a.feature";
const tagsCounted = (files: Parameters<typeof filesOf>[0]) => {
  const read = filesOf(files);
  const faults = tagFaults(read, COMMANDS, []);
  return testTagsCounts(faults, tagsReport(read, faults, []).read, notOnceQuick(read, COMMANDS));
};

describe("test-tags' counts", () => {
  it("are each fault by its code, a place that gave nothing, and each command without one scenario for quick", () => {
    // Arrange
    const quick = ["test-phase:quick+", "command:poll"];

    // Act
    const counts = tagsCounted({
      [FEATURE]: [
        carrying("scenario", 3, [...quick, "nothing:known"]),
        carrying("scenario", 6, quick),
      ],
    });

    // Assert
    expect(counts.map(({ of, in: place, many }) => [of, place, many])).toStrictEqual([
      ["TAG_NOT_KNOWN", FEATURE, 1],
      ["not-one-quick-scenario", "docs/dalbo/features", 1],
      ["not-one-quick-scenario", FEATURE, 1],
      ["nothing-read/shared-test", "packages", 1],
      ["nothing-read/tests", "packages", 1],
    ]);
  });

  it("name the features' folder where no feature was read", () => {
    // Act
    const counts = tagsCounted({ "packages/a/tests/unit/a.test.ts": 'it("b", c);' });

    // Assert
    expect(counts).toContainEqual({
      of: "nothing-read/features",
      in: "docs/dalbo/features",
      many: 1,
      ...NO_LIST,
    });
  });
});
