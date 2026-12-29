import { testFileTextSchema } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { type ParseScenarios, scenariosIn } from "#src/scenarioTimes/knownBy.ts";

/** What a scenario is known by, by what cucumber's parser gives (slice-031i, Design 7). */

const TEXT = testFileTextSchema.parse("Feature: a store");
const cells = (...values: readonly Parameters<typeof testFileTextSchema.parse>[0][]) => ({
  cells: values.map((value) => ({ value: testFileTextSchema.parse(value) })),
});
const ID = [{ name: "@store" }, { name: "@test-id:START-04" }];

const parseThree: ParseScenarios = () => ({
  feature: {
    children: [
      {},
      { scenario: { name: "a folder that's there", tags: ID, examples: [] } },
      { rule: { children: [{}, { scenario: { name: "no plan", tags: [], examples: [] } }] } },
    ],
  },
});

describe("a feature's scenarios", () => {
  it("are known by their id, or by their title where they have none, in the feature's order", () => {
    // Act
    const known = scenariosIn(TEXT, parseThree);

    // Assert
    expect(known).toStrictEqual(["START-04", "no plan"]);
  });

  it("are one for each row of their examples, known by its words, whichever table it's in", () => {
    // Arrange
    const examples = [
      { tableBody: [cells("a", "1"), cells("b", "2")] },
      { tableBody: [cells("c", "3")] },
    ];
    const parse: ParseScenarios = () => ({
      feature: { children: [{ scenario: { name: "<it>", tags: ID, examples } }] },
    });

    // Act
    const known = scenariosIn(TEXT, parse);

    // Assert
    expect(known).toStrictEqual(["START-04 (a, 1)", "START-04 (b, 2)", "START-04 (c, 3)"]);
  });

  it("are none in a file with no feature", () => {
    // Act
    const known = scenariosIn(TEXT, () => ({}));

    // Assert
    expect(known).toStrictEqual([]);
  });
});
