import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { featureTags, withTags } from "../../../src/tags/plugin.ts";
import { tempFolder } from "../../../src/tempFolders.ts";
import { FEATURE, parseTo, textOf } from "../../helpers/tagged.ts";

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

const pluginOn = (feature: typeof FEATURE | undefined, ...written: readonly string[]) => {
  const id = join(tempFolder("feature-"), "a.feature");
  writeFileSync(id, "Feature: a\n");
  return { id, given: () => featureTags(parseTo(feature)).transform(written.join("\n"), id) };
};

describe("a feature's tests, for Vitest", () => {
  it("have the tags of all they're under, each Examples its own", () => {
    const { given } = pluginOn(FEATURE, ...WRITTEN);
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

  it("are at their scenarios' lines, and the rest at none", () => {
    const { id, given } = pluginOn(FEATURE, ...WRITTEN);
    const map = given()?.map;
    expect(map?.sources).toEqual([id]);
    // `AAMA`: six lines on from the first, the 7th; `AAQA`: eight more, the 15th.
    expect(map?.mappings).toBe(";AAMA;AAAA;AAAA;;AAQA;AAAA;AAAA;AAAA;AAAA;AAAA;AAAA;;");
  });

  it("are at their lines in a long feature too", () => {
    const far = { location: { line: 1235 }, tags: [], examples: [] };
    const { given } = pluginOn(
      { location: { line: 1 }, tags: [], children: [{ scenario: far }] },
      "test('Scenario: far', a);",
    );
    // 1,234 lines on, doubled for its sign: 2,468, written 4, then 13, then 2.
    expect(given()?.map.mappings).toBe("AAktCA");
  });

  it("are left as they are in any other file, and in a feature with none", () => {
    expect(featureTags(parseTo(FEATURE)).transform("a", "/b.test.ts")).toBeNull();
    const { given } = pluginOn(undefined, "test.skip('')");
    expect(given()?.code).toBe("test.skip('')");
  });

  it("stop the file where they can't be told apart, or it doesn't parse", () => {
    expect(pluginOn(FEATURE, "test('one', a);").given).toThrow(
      /quickpickle wrote 1 tests of 3 scenarios/u,
    );
    const feature = { id: "a.feature", text: textOf("") };
    expect(() => withTags(textOf(""), feature, { is: "does-not-parse", line: null })).toThrow(
      "a.feature doesn't parse as a feature",
    );
  });
});
