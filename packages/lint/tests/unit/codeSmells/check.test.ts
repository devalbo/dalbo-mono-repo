/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/check.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { describe, expect, it } from "vitest";
import { listSchema, rowsAt, smellsReport } from "#src/ratchets/codeSmells/check.ts";
import { reportSchema } from "#src/ratchets/codeSmells/counts.ts";
import type { Site } from "#src/ratchets/codeSmells/counts.ts";
import type { Part, Smell } from "#src/ratchets/codeSmells/smells.ts";

/** code-smells' counts against its list (src/ratchets/codeSmells/check.ts). */

const site = (smell: Smell, line: number, part: Part): Site => ({
  package: "p",
  part,
  smell,
  file: "p/src/a.ts",
  line,
});

/** The list's rows, read as the check reads them. */
const rows = (...thresholds: readonly (readonly [Smell, Part, number])[]) =>
  listSchema.parse({
    approval: "the user",
    thresholds: thresholds.map(([smell, part, most]) => ({ package: "p", part, smell, most })),
  }).thresholds;

const LIST = "tooling/code-smells.approved.json";

describe("smellsReport, passing", () => {
  it("passes counts at their rows", () => {
    // Act
    const report = smellsReport(
      [site("let", 1, "src"), site("let", 2, "src")],
      rows(["let", "src", 2]),
      [],
    );

    // Assert
    expect(report).toStrictEqual({
      passed: true,
      lines: ["code-smells ✓: 2 sites, each count within its threshold"],
    });
  });

  it("passes no sites and no rows", () => {
    // Act
    const report = smellsReport([], [], []);

    // Assert
    expect(report.lines).toStrictEqual(["code-smells ✓: 0 sites, each count within its threshold"]);
  });
});

describe("smellsReport, refusing a count", () => {
  it("names each site of a count past its row, or with none", () => {
    // Act
    const report = smellsReport(
      [site("let", 1, "src"), site("let", 2, "src"), site("cast", 3, "tests")],
      rows(["let", "src", 1]),
      [],
    );

    // Assert
    expect(report).toStrictEqual({
      passed: false,
      lines: [
        `✗ p src: let: 2, past the 1 ${LIST} allows`,
        "    p/src/a.ts:1",
        "    p/src/a.ts:2",
        `✗ p tests: cast: 1, past the 0 ${LIST} allows`,
        "    p/src/a.ts:3",
        "code-smells ✗: 2 past, 0 under, 0 other, of 3 sites",
      ],
    });
  });

  it("says to lower a row a count is under, and to remove one with none", () => {
    // Act
    const report = smellsReport(
      [site("let", 1, "src")],
      rows(["let", "src", 3], ["any", "src", 1]),
      [],
    );

    // Assert
    expect(report.lines).toStrictEqual([
      `✗ ${LIST} allows p src: any 1, now none: remove its row`,
      `✗ ${LIST} allows p src: let 3, now 1: lower it to 1`,
      "code-smells ✗: 0 past, 2 under, 0 other, of 1 site",
    ]);
  });
});

describe("smellsReport, refusing the list and the run", () => {
  it("refuses a row listed twice, and a diagnostic not the plugin's", () => {
    // Act
    const report = smellsReport(
      [site("let", 1, "src")],
      rows(["let", "src", 1], ["let", "src", 1]),
      reportSchema.parse({
        diagnostics: [{ code: "eslint(x)", message: "said", filename: "p/src/a.ts", labels: [] }],
      }).diagnostics,
    );

    // Assert
    expect(report.lines).toStrictEqual([
      `✗ ${LIST} lists p src: let twice`,
      "✗ p/src/a.ts: eslint(x), not a smell: said",
      "code-smells ✗: 0 past, 0 under, 2 other, of 1 site",
    ]);
  });
});

describe("rowsAt", () => {
  it("gives a row per count, at the count, in order", () => {
    // Act
    const found = rowsAt([site("let", 1, "src"), site("cast", 2, "src"), site("let", 3, "src")]);

    // Assert
    expect(found).toStrictEqual([
      { package: "p", part: "src", smell: "cast", most: 1 },
      { package: "p", part: "src", smell: "let", most: 2 },
    ]);
  });
});
