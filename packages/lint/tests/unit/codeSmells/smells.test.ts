/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/smells.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { describe, expect, it } from "vitest";
import { partOf, PLUGIN_NAME, smellSchema } from "#src/ratchets/codeSmells/smells.ts";
import smellsPlugin from "#src/ratchets/codeSmells/smellsPlugin.ts";

/** code-smells' closed sets and its plugin (src/ratchets/codeSmells/smells.ts, smellsPlugin.ts). */

describe("partOf", () => {
  it.each([
    ["p/tests/a.ts", "tests"],
    ["/repo/p/fixtures/x/a.ts", "tests"],
    ["p/src/a.test.ts", "tests"],
    ["p/src/a.spec.tsx", "tests"],
    ["p/src/a.ts", "src"],
    ["/repo/p/stories/host/A.stories.tsx", "stories"],
    ["p/tests/stories/a.test.ts", "tests"],
    ["p/bin/tests.ts", "src"],
    ["p/a.config.ts", "src"],
  ])("puts %s in %s", (path, part) => {
    // Act
    const found = partOf(path);

    // Assert
    expect(found).toBe(part);
  });
});

describe("the plugin", () => {
  it("has one rule per smell, each named for it, under its name", () => {
    // Act
    const { meta, rules } = smellsPlugin;

    // Assert
    expect({ name: meta?.name, rules: Object.keys(rules) }).toStrictEqual({
      name: PLUGIN_NAME,
      rules: smellSchema.options,
    });
  });
});
