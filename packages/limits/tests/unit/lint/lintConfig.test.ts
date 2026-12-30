import { globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

import { limitRules } from "#src/lint/limitRules.ts";
import { limitsWith, overridesOf, packageJsonSchema } from "dalbo-limits";

import { printedConfig } from "#tests/helpers/printedBy.ts";
import type { Words } from "#tests/helpers/written.ts";

/**
 * The repo's oxlint.config.ts read back, as oxlint prints it (slice-017, Done when 2; slice-056): each package's file and function
 * lines are its limits, the style guide's or its package.json's own, and the three other size rules
 * pedantic holds are written at the values it held them by, so an oxlint upgrade can't move any of
 * them unseen.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
const config = printedConfig();

type Rules = (typeof config)["rules"];
/** `blocks`' rules in one, a later block's over an earlier's. */
const rulesOf = (blocks: readonly Rules[]) =>
  Object.fromEntries(blocks.flatMap((rules) => Object.entries(rules)));

/** The rules that apply to a file of `folder`: the shared ones, then each override for it, in order. */
const rulesFor = (folder: Words) => {
  const own = config.overrides.filter(({ files }) => files.some((glob) => glob === `${folder}/**`));
  return rulesOf([config.rules, ...own.map(({ rules }) => rules)]);
};

const textAt = (path: Words) => readFileSync(join(ROOT, path), "utf8");
const packages = globSync("packages/*/package.json", { cwd: ROOT }).map((path) => ({
  folder: dirname(path),
  json: packageJsonSchema.parse(JSON.parse(textAt(path))),
}));

describe("the repo's lint, read back", () => {
  it("finds every package", () => {
    // Act, Assert
    expect(packages.map(({ folder }) => folder)).toStrictEqual(
      expect.arrayContaining(["packages/brands", "packages/dalbo", "packages/limits"]),
    );
  });

  it.each(packages)("holds $folder to its own limits", ({ folder, json }) => {
    // Arrange
    const expected = limitRules(limitsWith(overridesOf(json)));
    const [, fileLines] = expected["max-lines"];
    const [, functionLines] = expected["max-lines-per-function"];

    // Act
    const rules = rulesFor(folder);

    // Assert
    expect({
      "max-lines": rules["max-lines"],
      "max-lines-per-function": rules["max-lines-per-function"],
    }).toStrictEqual({
      "max-lines": ["deny", fileLines],
      "max-lines-per-function": ["deny", functionLines],
    });
  });

  it("writes the other size rules at pedantic's values", () => {
    // Act
    const shared = rulesOf([config.rules]);

    // Assert
    expect({
      classes: shared["max-classes-per-file"],
      depth: shared["max-depth"],
      callbacks: shared["max-nested-callbacks"],
    }).toStrictEqual({
      classes: ["deny", { max: 1, ignoreExpressions: false }],
      depth: ["deny", { max: 3 }],
      callbacks: ["deny", { max: 10 }],
    });
  });
});
