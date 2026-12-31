import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { AT_NONE } from "#src/lintCounts/atNone.ts";
import { BFG_PLUGINS } from "#src/lintCounts/bfgBase.ts";
import {
  DAILY_LINT_OVERRIDES,
  DAILY_LINT_RULES,
  heldAtNone,
  SMELLS,
} from "#src/lintCounts/dailyLint.ts";
import { DAILY_RULES } from "#src/lintCounts/dailyRules.ts";
import { type LintRule, lintRuleNameSchema } from "#src/lintCounts/lintCounts.contract.ts";
import { BFG_ON, HELD, namesIn } from "./rulesThere.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * The dailies' list against bfg-mono-repo's settings, `pnpm check`'s own, and the rules this oxlint has (slice-023b): so
 * an upgrade's new rule is seen here, and named with its mark or left out with why.
 */

/** The calls that run the tests every store shares, let by for good: these two and no more (slice-057o). */
const SHARED_TESTS = ["factStoreContract", "kindsContract"];
/** What the rules with finds for later let by there (slice-023k). */
const TOP_CALLS = ["Given", "When", "Then", "Before", "After", "setWorldConstructor"];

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

const LISTED: ReadonlySet<LintRule> = new Set(DAILY_RULES.map(({ rule }) => rule));

describe("the dailies' rules", () => {
  it("are each of bfg's, but what the check holds and what's left out with why", () => {
    // Arrange
    const known = new Set([...LISTED, ...HELD, ...LEFT_OUT.keys()]);

    // Act
    const missing = [...BFG_ON].filter((rule) => !known.has(rule));

    // Assert
    expect(missing).toStrictEqual([]);
  });

  it("are none of the check's, but the smells, held tighter here, and those at none, which it holds", () => {
    // Arrange
    const known = new Set([...namesIn(SMELLS), ...AT_NONE]);

    // Act
    const twice = DAILY_RULES.filter(({ rule }) => HELD.has(rule)).filter(
      ({ rule }) => !known.has(rule),
    );

    // Assert
    expect(twice).toStrictEqual([]);
  });

  it("are bfg's and the smells alone, each named once, and none that's left out", () => {
    // Arrange
    const known = new Set([...BFG_ON, ...namesIn(SMELLS)]);

    // Act
    const unknown = DAILY_RULES.filter(({ rule }) => !known.has(rule)).filter(
      ({ rule }) => !OWN.test(rule),
    );

    // Assert
    expect(unknown).toStrictEqual([]);
    expect(DAILY_RULES.filter(({ rule }) => LEFT_OUT.has(rule))).toStrictEqual([]);
    expect(LISTED.size).toBe(DAILY_RULES.length);
  });
});

describe("the dailies' rules, in the config", () => {
  it("are each turned on, at warn, by the config, and nothing else is", () => {
    // Act
    const on = Object.fromEntries(
      [DAILY_LINT_RULES, ...DAILY_LINT_OVERRIDES.map(({ rules }) => rules)].flatMap((rules) =>
        Object.entries(rules),
      ),
    );

    // Assert
    expect(new Set(Object.keys(on))).toStrictEqual(LISTED);
    expect(Object.values(on).map(([level]) => level)).toStrictEqual(DAILY_RULES.map(() => "warn"));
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
    expect(Object.fromEntries(most)).toStrictEqual({
      complexity: 8,
      "max-depth": 3,
      "max-lines": 200,
      "max-lines-per-function": 30,
      "max-nested-callbacks": 3,
      "max-params": 3,
      "max-statements": 15,
    });
    const noBlanksOrComments = { skipBlankLines: true, skipComments: true };
    expect([
      SMELLS["eslint/max-lines"][0],
      SMELLS["eslint/max-lines-per-function"][0],
    ]).toMatchObject([noBlanksOrComments, noBlanksOrComments]);
    const tests = ["**/tests/**", "**/e2e/**", "**/*.test.ts", "**/*.spec.ts"];
    expect(smells).toMatchObject({
      files: ["**/*"],
      excludeFiles: tests,
      rules: { "eslint/max-params": ["warn", { max: 3 }] },
    });
    expect(inTests).toStrictEqual({
      files: tests,
      rules: { "vitest/require-hook": ["warn", { allowedFunctionCalls: SHARED_TESTS }] },
    });
    expect(Object.keys(DAILY_LINT_RULES).filter((rule) => rule in SMELLS)).toStrictEqual([]);
  });
});

describe("the settings, beside the smells'", () => {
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
    expect(notInTests?.rules).toStrictEqual({
      ...Object.fromEntries(
        Object.entries(SMELLS).map(([rule, settings]) => [rule, ["warn", ...settings]]),
      ),
      "immutable/inferred-readonly": ["warn"],
      "immutable/readonly-fields": ["warn"],
      "unwritable/no-throw": loud,
      "unwritable/throw-fails-loudly": loud,
    });
    expect(notInBrands).toStrictEqual({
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
      [
        4,
        {
          "vitest/require-hook": [
            "error",
            { allowedFunctionCalls: [...SHARED_TESTS, ...TOP_CALLS] },
          ],
        },
      ],
    ]);
    for (const { plugins: on, excludeFiles } of blocks) {
      expect(on).toStrictEqual([...BFG_PLUGINS]);
      expect(excludeFiles).toContain("packages/*/fixtures/**");
    }
  });
});
