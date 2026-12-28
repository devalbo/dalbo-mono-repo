import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { featureTags, withTags } from "../../../src/tags/plugin.ts";
import { tempFolder } from "../../../src/inTests/tempFolders.ts";
import { FEATURE, fileAt, parseTo, textOf } from "../../helpers/tagged.ts";

/** quickpickle's code given its tags and its lines, on code like its own; the real thing is dalbo's (slice-031f, TAG-06). */

/** As quickpickle writes FEATURE: a test a scenario, and one for each of an Outline's two `Examples`. */
const WRITTEN = [
  `describe('Feature: a', () => {`,
  `  test('Scenario: one (@test-id:AB-01)', async (context) => {`,
  `    await step();`,
  `  });`,
  `  describe('Rule: r', () => {`,
  `    test.for([`,
  `      {"_0":"1"}`,
  `    ])(`,
  `      'Scenario Outline: two $_0',`,
  `      async ({ _0 }, context) => {}`,
  `    );`,
  `    test.for([{"_0":"3"}])('Scenario Outline: two $_0', async () => {});`,
  `  });`,
  `});`,
];

const pluginOn = (feature: typeof FEATURE | undefined, ...written: typeof WRITTEN) => {
  const id = join(tempFolder("feature-"), "a.feature");
  writeFileSync(id, "Feature: a\n");
  return { id, given: () => featureTags(parseTo(feature)).transform(written.join("\n"), id) };
};

describe("a feature's tests, for Vitest", () => {
  it("have the tags of all they're under, each Examples its own", () => {
    // Arrange
    const { given } = pluginOn(FEATURE, ...WRITTEN);

    // Act, Assert
    expect(
      given()
        ?.code.split("\n")
        .filter((line) => line.includes("tags:")),
    ).toEqual([
      `  test('Scenario: one (@test-id:AB-01)', { tags: ["slice:012d","test-id:AB-01"] }, async (context) => {`,
      `      'Scenario Outline: two $_0', { tags: ["slice:012d","store-setup:none","command:label","test-id:AB-02"] },`,
      `    test.for([{"_0":"3"}])('Scenario Outline: two $_0', { tags: ["slice:012d","store-setup:none","command:label"] }, async () => {});`,
    ]);
  });
});

describe("a feature's tests, by their lines", () => {
  it("are at their scenarios' lines, its feature and Rule at their own, and the rest at none", () => {
    // Arrange
    const { id, given } = pluginOn(FEATURE, ...WRITTEN);

    // Act
    const map = given()?.map;

    // Assert
    expect(map?.sources).toEqual([id]);
    // The feature a line on from the first, the 2nd; its scenario 5 more, the 7th; the Rule 5 more, the 12th; and its
    // Outline 3 more, the 15th.
    expect(map?.mappings).toBe("AACA;AAKA;AAAA;AAAA;AAKA;AAGA;AAAA;AAAA;AAAA;AAAA;AAAA;AAAA;;");
  });

  it("are at their lines in a long feature too", () => {
    // Arrange
    const far = { location: { line: 1235 }, tags: [], examples: [] };
    const { given } = pluginOn(
      { location: { line: 1 }, tags: [], children: [{ scenario: far }] },
      "test('Scenario: far', a);",
    );

    // Act, Assert
    // 1,234 lines on, doubled for its sign: 2,468, written 4, then 13, then 2.
    expect(given()?.map.mappings).toBe("AAktCA");
  });
});

describe("a file's tests, with no feature's tags to give", () => {
  it("are left as they are in any other file, and in a feature with none", () => {
    // Act, Assert
    expect(featureTags(parseTo(FEATURE)).transform("a", "/b.test.ts")).toBeNull();

    // Arrange
    const { given } = pluginOn(undefined, "test.skip('')");

    // Act, Assert
    expect(given()?.code).toBe("test.skip('')");
  });
});

describe("a feature whose tests can't be told apart", () => {
  it("stop the file where they can't be told apart, or it doesn't parse", () => {
    // Act, Assert
    expect(pluginOn(FEATURE, "test('one', a);").given).toThrow(
      /quickpickle wrote 1 tests of 3 scenarios/u,
    );
    expect(pluginOn(FEATURE, "test('one', ;").given).toThrow(
      /what quickpickle wrote of it doesn't parse/u,
    );

    // Arrange
    const feature = { id: fileAt("a.feature"), text: textOf("") };

    // Act, Assert
    expect(() => withTags(textOf(""), feature, { is: "does-not-parse", line: null })).toThrow(
      "a.feature doesn't parse as a feature",
    );
  });
});

describe("a feature's tests, kept on disk", () => {
  it("are kept by Vitest from run to run by this plugin's code too, and no other file is", () => {
    // Arrange
    const keys: unknown[] = [];

    // Act
    featureTags(parseTo(FEATURE)).configureVitest({
      defineCacheKeyGenerator: (generator) => {
        const asked: Omit<Parameters<typeof generator>[0], "environment"> = {
          id: "a.feature",
          sourceCode: "",
        };
        for (const id of ["a.feature", "b.feature", "a.test.ts"]) {
          const key: unknown = Reflect.apply(generator, undefined, [{ ...asked, id }]);
          keys.push(key);
        }
      },
    });

    // Assert
    expect(keys[0]).toMatch(/^[0-9a-f]{64}$/u);
    expect(keys).toEqual([keys[0], keys[0], undefined]);
  });
});
