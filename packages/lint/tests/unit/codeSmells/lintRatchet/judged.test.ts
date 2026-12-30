import { describe, expect, it } from "vitest";
import { lintJudged, lintListedTwice } from "#src/codeSmells/lintRatchet/judged.ts";
import { find, listOf, nowWith } from "./lintScene.ts";

/** Each design rule's count against its row, and each rule's one home (src/codeSmells/lintRatchet/judged.ts). */

const LIST = "lint-counts.approved.json";
const [PARAMS, CYCLE, AS_CONST] = ["eslint/max-params", "import/no-cycle", "flow/as-const"];
/** One rule with a row, one an error, and one a smell counts. */
const NOW = nowWith([CYCLE], "{}");

/** A fourth design rule. */
const WITH_COMPLEXITY = JSON.stringify({
  designRules: {
    [PARAMS]: [{ max: 3 }],
    [CYCLE]: null,
    [AS_CONST]: null,
    "eslint/complexity": null,
  },
});

describe("lintJudged, passing", () => {
  it("passes a rule at its row, one that's an error, and one a smell counts, with neither", () => {
    // Arrange
    const sites = [find(PARAMS, 1, "src"), find(PARAMS, 2, "src"), find(AS_CONST, 3, "src")];

    // Act
    const judged = lintJudged(sites, NOW, listOf([[PARAMS, 2]], "{}"));

    // Assert
    expect(judged).toStrictEqual({
      exit: 0,
      counts: [
        { of: PARAMS, in: "packages/p/src/a.ts", many: 2, needsApproval: true },
        { of: AS_CONST, in: "packages/p/src/a.ts", many: 1, needsApproval: false },
      ],
      lines: [`lint-counts ✓: 2 finds, each count as ${LIST} has it`],
    });
  });

  it("says one find as one", () => {
    // Act
    const { lines } = lintJudged([find(PARAMS, 1, "src")], NOW, listOf([[PARAMS, 1]], "{}"));

    // Assert
    expect(lines).toStrictEqual([`lint-counts ✓: 1 find, each count as ${LIST} has it`]);
  });
});

describe("lintJudged, refusing a count", () => {
  it("names the rule, the package, the part and each place past its row, or with none", () => {
    // Arrange
    const sites = [find(PARAMS, 1, "src"), find(PARAMS, 2, "src"), find(CYCLE, 3, "tests")];

    // Act
    const { exit, lines } = lintJudged(sites, NOW, listOf([[PARAMS, 1]], "{}"));

    // Assert
    expect(exit).toBe(1);
    expect(lines).toStrictEqual([
      `✗ packages/p src: ${PARAMS}: 2, past the 1 ${LIST} allows`,
      "    packages/p/src/a.ts:1",
      "    packages/p/src/a.ts:2",
      `✗ packages/p tests: ${CYCLE}: 1, past the 0 ${LIST} allows`,
      "    packages/p/src/a.ts:3",
      "lint-counts ✗: 2 past, 0 under, 0 otherwise wrong, of 3 finds",
    ]);
  });
});

describe("lintJudged, refusing the list", () => {
  it("says what to lower a row to, and to take one out at none", () => {
    // Arrange
    const list = listOf(
      [
        [PARAMS, 3],
        ["eslint/complexity", 1],
      ],
      "{}",
    );

    // Act
    const { exit, lines } = lintJudged(
      [find(PARAMS, 1, "src")],
      nowWith([CYCLE], WITH_COMPLEXITY),
      list,
    );

    // Assert
    expect(exit).toBe(1);
    expect(lines).toContain(
      `✗ ${LIST} allows packages/p src: ${PARAMS} 3, and there's 1: lower it to that`,
    );
    expect(lines).toContain(
      `✗ ${LIST} allows packages/p src: eslint/complexity 1, and there's none: take its row out`,
    );
  });

  it("refuses a row listed twice", () => {
    // Arrange
    const list = listOf(
      [
        [PARAMS, 1],
        [PARAMS, 1],
      ],
      "{}",
    );

    // Act
    const { exit, lines } = lintJudged([find(PARAMS, 1, "src")], NOW, list);

    // Assert
    expect(exit).toBe(1);
    expect(lines).toContain(`✗ ${LIST} lists packages/p src: ${PARAMS} twice`);
    expect(lintListedTwice(list)).toHaveLength(1);
  });
});

describe("lintJudged, refusing a rule with two homes, or none", () => {
  it.each([
    ["an error", CYCLE, NOW, "oxlint.config.ts has it as an error"],
    ["not a design rule", "eslint/curly", NOW, "it isn't a design rule"],
    ["counted by a smell", AS_CONST, NOW, "a smell counts it already"],
  ])("refuses a row for one that's %s", (_what, rule, now, why) => {
    // Act
    const { exit, lines } = lintJudged(
      [find(PARAMS, 1, "src")],
      now,
      listOf(
        [
          [PARAMS, 1],
          [rule, 1],
        ],
        "{}",
      ),
    );

    // Assert
    expect(exit).toBe(1);
    expect(lines).toContain(`✗ ${LIST} has a row for ${rule}, and ${why}`);
  });
});

describe("lintJudged, refusing a rule nothing holds, or named wrongly", () => {
  it("refuses one at none that isn't an error, saying where to name it", () => {
    // Act
    const { exit, lines } = lintJudged(
      [find(PARAMS, 1, "src")],
      nowWith([], "{}"),
      listOf([[PARAMS, 1]], "{}"),
    );

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(
      `✗ ${CYCLE} has come to none, and nothing holds it there: name it in packages/lint/src/lintCounts/atNone.ts`,
    );
  });

  it("refuses one named with its smell that isn't a design rule", () => {
    // Arrange
    const over = JSON.stringify({
      countedBySmell: { [AS_CONST]: "as-const", "eslint/curly": "let" },
    });

    // Act
    const { exit, lines } = lintJudged(
      [find(PARAMS, 1, "src")],
      nowWith([CYCLE], over),
      listOf([[PARAMS, 1]], over),
    );

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(
      "✗ eslint/curly is named with the smell that counts it, and isn't a design rule",
    );
  });
});
