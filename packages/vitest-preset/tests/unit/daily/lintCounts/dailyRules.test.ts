import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "../../../../src/inTests/programLimit.ts";
import { z } from "zod";
import {
  BFG_CATEGORIES,
  BFG_NAMED,
  BFG_OFF,
  BFG_PLUGINS,
} from "../../../../src/daily/lintCounts/bfgBase.ts";
import {
  DAILY_LINT_OVERRIDES,
  DAILY_LINT_RULES,
  SMELLS,
} from "../../../../src/daily/lintCounts/dailyLint.ts";
import { DAILY_RULES } from "../../../../src/daily/lintCounts/dailyRules.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * The dailies' list against bfg-mono-repo's settings, `pnpm check`'s own, and the rules this oxlint has (slice-023b): so
 * an upgrade's new rule is seen here, and named with its mark or left out with why.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..", "..");
const oxlint = (...args: Parameters<typeof execFileSync>[1] & readonly unknown[]): unknown =>
  JSON.parse(
    execFileSync(join(ROOT, "node_modules/.bin/oxlint"), args, { cwd: ROOT, encoding: "utf8" }),
  );

const registrySchema = z.array(
  z.object({ scope: z.string(), value: z.string(), category: z.string() }),
);
const REGISTRY = registrySchema.parse(oxlint("--rules", "-f", "json")).map((rule) => ({
  name: `${rule.scope.replaceAll("_", "-")}/${rule.value}`,
  plugin: rule.scope.replaceAll("_", "-"),
  category: rule.category,
}));

/** What `pnpm check` holds, by oxlint's own reading of its settings: eslint's are given with no plugin. */
const heldSchema = z.object({ rules: z.record(z.string(), z.unknown()) });
const HELD: ReadonlySet<unknown> = new Set(
  Object.entries(heldSchema.parse(oxlint("-c", "oxlint.config.ts", "--print-config")).rules)
    .filter(([, level]) => level !== "allow" && level !== "off")
    .map(([name]) => (name.includes("/") ? name : `eslint/${name}`)),
);

/** bfg has it on, and the dailies don't, each with why. */
const LEFT_OUT = new Map([
  [
    "import/no-nodejs-modules",
    "the Node fence of oxlint.config.ts holds it, by package and by file",
  ],
]);

/** Its own plugins', which its shared lint has on too: packages/lint's integration tests hold the list to the plugins. */
const OWN =
  /^(?:boundaries|closed-sets|comments|flow|immutable|named-shapes|naming|parameters|processes|site-paths|unwritable)\//u;

const LISTED: ReadonlySet<unknown> = new Set(DAILY_RULES.map(({ rule }) => rule));
const plugins: ReadonlySet<unknown> = new Set(["eslint", ...BFG_PLUGINS]);
const categories: ReadonlySet<unknown> = new Set(BFG_CATEGORIES);
const BFG_ON = new Set([
  ...REGISTRY.filter(
    ({ name, plugin, category }) =>
      plugins.has(plugin) && categories.has(category) && !BFG_OFF.has(name),
  ).map(({ name }) => name),
  ...Object.keys(BFG_NAMED),
]);

describe("the dailies' rules", () => {
  it("are each of bfg's, but what the check holds and what's left out with why", () => {
    const missing = [...BFG_ON].filter(
      (rule) => !LISTED.has(rule) && !HELD.has(rule) && !LEFT_OUT.has(rule),
    );
    expect(missing).toEqual([]);
  });

  it("are none of the check's, but the smells, which are held tighter here", () => {
    const smells: ReadonlySet<unknown> = new Set(Object.keys(SMELLS));
    const twice = DAILY_RULES.filter(({ rule }) => HELD.has(rule) && !smells.has(rule));
    expect(twice).toEqual([]);
  });

  it("are bfg's and the smells alone, each named once, and none that's left out", () => {
    const known = new Set([...BFG_ON, ...Object.keys(SMELLS)]);
    const unknown = DAILY_RULES.filter(({ rule }) => !known.has(rule) && !OWN.test(rule));
    expect(unknown).toEqual([]);
    expect(DAILY_RULES.filter(({ rule }) => LEFT_OUT.has(rule))).toEqual([]);
    expect(LISTED.size).toBe(DAILY_RULES.length);
  });

  it("are each turned on, at warn, by the config, and nothing else is", () => {
    const on = Object.fromEntries(
      [DAILY_LINT_RULES, ...DAILY_LINT_OVERRIDES.map(({ rules }) => rules)].flatMap((rules) =>
        Object.entries(rules),
      ),
    );
    expect(new Set(Object.keys(on))).toEqual(LISTED);
    expect(Object.values(on).map(([level]) => level)).toEqual(DAILY_RULES.map(() => "warn"));
  });
});

/** Every number and choice a count goes by: one changed bends each trend from that day, so it's changed here too. */
describe("the settings", () => {
  it("are the smells' as they were before, and never in tests", () => {
    const most = Object.entries(SMELLS).map(([rule, [{ max }]]) => [rule.split("/")[1], max]);
    expect(Object.fromEntries(most)).toEqual({
      complexity: 8,
      "max-depth": 3,
      "max-lines": 200,
      "max-lines-per-function": 30,
      "max-nested-callbacks": 3,
      "max-params": 3,
      "max-statements": 15,
    });
    const noBlanksOrComments = { skipBlankLines: true, skipComments: true };
    expect(SMELLS["eslint/max-lines"][0]).toMatchObject(noBlanksOrComments);
    expect(SMELLS["eslint/max-lines-per-function"][0]).toMatchObject(noBlanksOrComments);
    const [smells, inTests] = DAILY_LINT_OVERRIDES;
    const tests = ["**/tests/**", "**/e2e/**", "**/*.test.ts", "**/*.spec.ts"];
    expect(smells).toMatchObject({ files: ["**/*"], excludeFiles: tests });
    expect(smells?.rules).toMatchObject({ "eslint/max-params": ["warn", { max: 3 }] });
    expect(inTests).toEqual({ files: tests, rules: { "vitest/require-hook": ["warn"] } });
    expect(Object.keys(DAILY_LINT_RULES).filter((rule) => rule in SMELLS)).toEqual([]);
  });

  it("are bfg's, for each rule it gives any", () => {
    expect(DAILY_LINT_RULES).toMatchObject({
      "eslint/one-var": ["warn", "never"],
      "eslint/func-style": ["warn", "expression"],
      "import/consistent-type-specifier-style": ["warn", "prefer-top-level"],
      "eslint/no-duplicate-imports": ["warn", { allowSeparateTypeImports: true }],
      "import/extensions": ["warn", "always", { ignorePackages: true }],
      "import/max-dependencies": ["warn", { max: 10 }],
      "vitest/max-expects": ["warn", { max: 5 }],
      "complexity/complexity": ["warn", { cyclomatic: 10, cognitive: 10, minLines: 0 }],
    });
  });
});

describe("where bfg's own plugins are read, and by what", () => {
  it("four never in tests, one not in brands, and one class thrown on purpose", () => {
    // Arrange
    const loud = ["warn", { loud: ["StoreLocked"] }];

    // Act
    const [notInTests, , notInBrands] = DAILY_LINT_OVERRIDES;

    // Assert
    expect(notInTests?.rules).toEqual({
      ...Object.fromEntries(
        Object.entries(SMELLS).map(([rule, settings]) => [rule, ["warn", ...settings]]),
      ),
      "immutable/inferred-readonly": ["warn"],
      "immutable/readonly-fields": ["warn"],
      "unwritable/no-throw": loud,
      "unwritable/throw-fails-loudly": loud,
    });
    expect(notInBrands).toEqual({
      files: ["**/*"],
      excludeFiles: ["packages/brands/**"],
      rules: { "closed-sets/no-bare-brand": ["warn"] },
    });
  });
});
