import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { DeepReadonly } from "dalbo-brands";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { z } from "zod";
import { AT_NONE } from "#src/lintCounts/atNone.ts";
import { BFG_NAMED, BFG_PLUGINS } from "#src/lintCounts/bfgBase.ts";
import {
  DAILY_LINT_OVERRIDES,
  DAILY_LINT_RULES,
  heldAtNone,
  SMELLS,
} from "#src/lintCounts/dailyLint.ts";
import { DAILY_RULES } from "#src/lintCounts/dailyRules.ts";
import { type LintRule, lintRuleNameSchema } from "#src/lintCounts/lintCounts.contract.ts";
import { BFG_CATEGORIES, BFG_OFF } from "./bfgLeftOut.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * The dailies' list against bfg-mono-repo's settings, `pnpm check`'s own, and the rules this oxlint has (slice-023b): so
 * an upgrade's new rule is seen here, and named with its mark or left out with why.
 */

/** What the rules with finds for later let by there (slice-023k). */
const STEPS = ["Given", "When", "Then", "Before", "After"];
const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
const oxlint = <Said extends z.ZodType>(said: Said, ...args: readonly ReturnType<typeof join>[]) =>
  said.parse(
    JSON.parse(
      execFileSync(join(ROOT, "node_modules/.bin/oxlint"), args, { cwd: ROOT, encoding: "utf8" }),
    ),
  );

const registrySchema = z.array(
  z.object({ scope: z.string(), value: z.string(), category: z.string() }),
);
const REGISTRY = oxlint(registrySchema, "--rules", "-f", "json").map((rule) => ({
  name: lintRuleNameSchema.parse(`${rule.scope.replaceAll("_", "-")}/${rule.value}`),
  plugin: rule.scope.replaceAll("_", "-"),
  category: rule.category,
}));

/** What `pnpm check` holds, by oxlint's own reading of its settings: eslint's are given with no plugin. */
const heldSchema = z.object({ rules: z.record(z.string(), z.json()) });
const HELD: ReadonlySet<LintRule> = new Set(
  Object.entries(oxlint(heldSchema, "-c", "oxlint.config.ts", "--print-config").rules)
    .filter(([, level]) => level !== "allow" && level !== "off")
    .map(([name]) => lintRuleNameSchema.parse(name.includes("/") ? name : `eslint/${name}`)),
);

/** bfg has it on, and the dailies don't, each with why. */
const LEFT_OUT = new Map([
  [
    lintRuleNameSchema.parse("import/no-nodejs-modules"),
    "the Node fence of oxlint.config.ts holds it, by package and by file",
  ],
  [
    lintRuleNameSchema.parse("typescript/consistent-return"),
    "it wants a default after a switch that returns from every case; flow/no-bare-return-beside-value has its place (slice-023j)",
  ],
]);

/** Its own plugins', which its shared lint has on too: packages/lint's integration tests hold the list to the plugins. */
const OWN =
  /^(?:boundaries|closed-sets|comments|flow|immutable|named-shapes|naming|parameters|processes|site-paths|unwritable)\//u;

const namesIn = (settings: DeepReadonly<typeof BFG_NAMED | typeof SMELLS>) =>
  Object.keys(settings).map((name) => lintRuleNameSchema.parse(name));

const LISTED: ReadonlySet<LintRule> = new Set(DAILY_RULES.map(({ rule }) => rule));
const plugins = new Set(["eslint", ...BFG_PLUGINS]);
const categories = new Set(BFG_CATEGORIES);
const BFG_ON = new Set([
  ...REGISTRY.filter(
    ({ name, plugin, category }) =>
      plugins.has(plugin) && categories.has(category) && !BFG_OFF.has(name),
  ).map(({ name }) => name),
  ...namesIn(BFG_NAMED),
]);

describe("the dailies' rules", () => {
  it("are each of bfg's, but what the check holds and what's left out with why", () => {
    // Act
    const missing = [...BFG_ON].filter(
      (rule) => !LISTED.has(rule) && !HELD.has(rule) && !LEFT_OUT.has(rule),
    );

    // Assert
    expect(missing).toEqual([]);
  });

  it("are none of the check's, but the smells, held tighter here, and those at none, which it holds", () => {
    // Arrange
    const known = new Set([...namesIn(SMELLS), ...AT_NONE]);

    // Act
    const twice = DAILY_RULES.filter(({ rule }) => HELD.has(rule) && !known.has(rule));

    // Assert
    expect(twice).toEqual([]);
  });

  it("are bfg's and the smells alone, each named once, and none that's left out", () => {
    // Arrange
    const known = new Set([...BFG_ON, ...namesIn(SMELLS)]);

    // Act
    const unknown = DAILY_RULES.filter(({ rule }) => !known.has(rule) && !OWN.test(rule));

    // Assert
    expect(unknown).toEqual([]);
    expect(DAILY_RULES.filter(({ rule }) => LEFT_OUT.has(rule))).toEqual([]);
    expect(LISTED.size).toBe(DAILY_RULES.length);
  });

  it("are each turned on, at warn, by the config, and nothing else is", () => {
    // Act
    const on = Object.fromEntries(
      [DAILY_LINT_RULES, ...DAILY_LINT_OVERRIDES.map(({ rules }) => rules)].flatMap((rules) =>
        Object.entries(rules),
      ),
    );

    // Assert
    expect(new Set(Object.keys(on))).toEqual(LISTED);
    expect(Object.values(on).map(([level]) => level)).toEqual(DAILY_RULES.map(() => "warn"));
  });
});

/** Every number and choice a count goes by: one changed bends each trend from that day, so it's changed here too. */
describe("the settings", () => {
  it("are the smells' as they were before, and never in tests", () => {
    // Act
    const most = Object.entries(SMELLS).map(([rule, settings]) => [
      rule.split("/")[1],
      settings[0]?.max,
    ]);
    const [smells, inTests] = DAILY_LINT_OVERRIDES;

    // Assert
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
    const tests = ["**/tests/**", "**/e2e/**", "**/*.test.ts", "**/*.spec.ts"];
    expect(smells).toMatchObject({ files: ["**/*"], excludeFiles: tests });
    expect(smells?.rules).toMatchObject({ "eslint/max-params": ["warn", { max: 3 }] });
    expect(inTests).toEqual({ files: tests, rules: { "vitest/require-hook": ["warn"] } });
    expect(Object.keys(DAILY_LINT_RULES).filter((rule) => rule in SMELLS)).toEqual([]);
  });

  it("are bfg's, for each rule it gives any", () => {
    // Act
    const rules = DAILY_LINT_RULES;

    // Assert
    expect(rules).toMatchObject({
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

describe("rules at none, as the check has them", () => {
  it("are each an error where the dailies read it, with the plugins named in every block", () => {
    // Arrange
    const named = ["import/no-cycle", "vitest/require-hook", "eslint/max-params"].map((name) =>
      lintRuleNameSchema.parse(name),
    );

    // Act
    const blocks = heldAtNone(named);

    // Assert
    expect(blocks.map(({ files, rules }) => [files.length, rules])).toStrictEqual([
      [1, { "import/no-cycle": ["error"] }],
      [1, { "eslint/max-params": ["error", { max: 3 }] }],
      [4, { "vitest/require-hook": ["error", { allowedFunctionCalls: STEPS }] }],
    ]);
    for (const { plugins: on, excludeFiles } of blocks) {
      expect(on).toStrictEqual([...BFG_PLUGINS]);
      expect(excludeFiles).toContain("packages/*/fixtures/**");
    }
  });
});
