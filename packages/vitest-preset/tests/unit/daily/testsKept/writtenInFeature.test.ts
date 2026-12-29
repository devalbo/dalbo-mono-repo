import { describe, expect, it } from "vitest";
import { writtenInFeature } from "#src/daily/testsKept/writtenInFeature.ts";
import type { GherkinFeature, GherkinScenario } from "#src/tags/read/gherkin.contract.ts";
import { FEATURE, fileAt, parseTo, textOf } from "#tests/helpers/tagged.ts";

/**
 * A feature's scenarios, one for each row of an Outline's Examples (slice-047f, Design 3), as quickpickle's parser gives
 * them, made here: its own parser is run on real text in dalbo's integration tests, `testsKept.test.ts`.
 */

const FILE = fileAt("docs/dalbo/features/a.feature");
const at = { location: { line: 1 } };
const row = { cells: [] };
const PLAIN = { ...at, name: "plain", tags: [], examples: [] };
const OUTLINE = {
  ...at,
  name: "row <n>",
  tags: [{ ...at, name: "@test-phase:quick+" }],
  examples: [
    { ...at, name: "", tags: [], tableBody: [row, row] },
    { ...at, name: "", tags: [{ ...at, name: "@blocked-by:slice-002e" }], tableBody: [row] },
  ],
};
const featureOf = (scenario: GherkinScenario, inRule: GherkinScenario): GherkinFeature => {
  const rule = {
    ...at,
    name: "a rule",
    tags: [{ ...at, name: "@store-setup:none" }],
    children: [{}, { scenario: inRule }],
  };
  const tags = [{ ...at, name: "@test-phase:daily+" }];
  return { ...FEATURE, tags, children: [{}, { scenario }, { rule }] };
};
const read = (feature?: GherkinFeature) => {
  const said = writtenInFeature(parseTo(feature))(FILE, textOf("Feature: a"));
  if (said.is === "does-not-parse") throw new Error(`${said.file} doesn't parse`);
  return said.tests.tests;
};

describe("the scenarios written in a feature", () => {
  it("are one each, and one for each row of an Outline's every Examples, with what each says", () => {
    // Arrange
    const feature = featureOf(PLAIN, OUTLINE);

    // Act
    const tests = read(feature);

    // Assert
    expect(tests.map(({ runs, setup, type }) => [runs, setup, type])).toStrictEqual([
      ["daily+", "any", "integration"],
      ["quick+", "none", "integration"],
      ["quick+", "none", "integration"],
      ["blocked", "none", "integration"],
    ]);
    expect(tests[0]?.name).toContain("plain");
    expect(new Set(tests.slice(1).map(({ name }) => name)).size).toBe(1);
    expect(tests[1]?.name).toMatch(/a rule.*row <n>/u);
  });

  it("are none in a file with no feature", () => {
    // Arrange
    const nothing = undefined;

    // Act
    const tests = read(nothing);

    // Assert
    expect(tests).toStrictEqual([]);
  });

  it("don't parse where the parser throws, and the file is named", () => {
    // Arrange
    const reading = writtenInFeature(() => {
      throw new Error("(3:1)");
    });

    // Act
    const said = reading(FILE, textOf("Scenario"));

    // Assert
    expect(said).toStrictEqual({ is: "does-not-parse", file: FILE });
  });
});
