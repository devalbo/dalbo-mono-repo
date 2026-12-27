/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/smells.test.ts at 7ce6e0de0. */
import { describe, expect, it } from "vitest";
import { smellSchema } from "#src/codeSmells/codeSmells.contract.ts";
import { partOf, partOfLinted, PLUGIN_NAME } from "#src/codeSmells/rules/smells.ts";
import { smellsPluginBy } from "#src/codeSmells/rules/smellsPlugin.ts";
import { manifestsOf } from "#tests/helpers/manifests.ts";

/** code-smells' closed sets and its plugin (src/codeSmells/rules/smells.ts, smellsPlugin.ts). */

describe("partOf", () => {
  it.each([
    ["p/tests/a.ts", "tests"],
    ["/repo/p/fixtures/x/a.ts", "tests"],
    ["p/src/a.test.ts", "tests"],
    ["p/shared-test/a.ts", "tests"],
    ["p/src/a.ts", "src"],
    ["p/bin/tests.ts", "src"],
    ["p/a.config.ts", "src"],
  ])("puts %s in %s", (path, part) => {
    // Act
    const found = partOf(path);

    // Assert
    expect(found).toBe(part);
  });
});

describe("partOfLinted", () => {
  it("goes by the path from where the lint runs, wherever that is", () => {
    // Act
    const inRepo = partOfLinted({ cwd: "/tests/repo", filename: "/tests/repo/p/src/a.ts" });
    const outside = partOfLinted({ cwd: "/repo", filename: "/other/tests/a.ts" });

    // Assert
    expect([inRepo, outside]).toStrictEqual(["src", "tests"]);
  });
});

describe("the plugin", () => {
  it("has one rule per smell, each named for it, under its name", () => {
    // Act
    const { meta, rules } = smellsPluginBy(manifestsOf({}));

    // Assert
    expect({ name: meta?.name, rules: Object.keys(rules) }).toStrictEqual({
      name: PLUGIN_NAME,
      rules: smellSchema.options,
    });
  });
});
