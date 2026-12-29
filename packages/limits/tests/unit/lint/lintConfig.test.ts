import { globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

import config from "../../../../../oxlint.config.ts";
import { limitRules } from "#src/lint/limitRules.ts";
import { limitsWith, overridesOf, packageJsonSchema } from "dalbo-limits";

import type { Words } from "#tests/helpers/written.ts";

/**
 * The repo's oxlint.config.ts read back (slice-017, Done when 2): each package's file and function
 * lines are its limits, the style guide's or its package.json's own, and the three other size rules
 * pedantic holds are written at the values it held them by, so an oxlint upgrade can't move any of
 * them unseen.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");

/** The rules that apply to a file of `folder`: the shared ones, then each override for it, in order. */
const rulesFor = (folder: Words) => {
  const own = config.overrides.filter(({ files }) => files.some((glob) => glob === `${folder}/**`));
  return Object.fromEntries(
    [config.rules, ...own.map(({ rules }) => rules)].flatMap((rules) =>
      Object.entries(rules ?? {}),
    ),
  );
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

    // Act
    const rules = rulesFor(folder);

    // Assert
    expect({
      "max-lines": rules["max-lines"],
      "max-lines-per-function": rules["max-lines-per-function"],
    }).toStrictEqual(expected);
  });

  it("writes the other size rules at pedantic's values", () => {
    // Act, Assert
    expect({
      classes: config.rules["max-classes-per-file"],
      depth: config.rules["max-depth"],
      callbacks: config.rules["max-nested-callbacks"],
    }).toStrictEqual({
      classes: ["error", { max: 1, ignoreExpressions: false }],
      depth: ["error", { max: 3 }],
      callbacks: ["error", { max: 10 }],
    });
  });
});
