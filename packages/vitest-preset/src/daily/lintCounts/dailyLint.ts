import { BFG_NAMED } from "./bfgBase.ts";
import { DAILY_RULES } from "./dailyRules.ts";
import { IN_SOURCE_ALONE, NOT_IN_BRANDS, OWN_NAMED, OWN_PLUGINS } from "./ownPlugins.ts";

/** What `oxlint.dailies.config.ts` turns on, and where (slice-023b): every rule of the list, at warn. */

/** The seven the dailies counted before, at the numbers they had, for the trend to go on. */
export const SMELLS = {
  "eslint/complexity": [{ max: 8 }],
  "eslint/max-depth": [{ max: 3 }],
  "eslint/max-lines": [{ max: 200, skipBlankLines: true, skipComments: true }],
  "eslint/max-lines-per-function": [{ max: 30, skipBlankLines: true, skipComments: true }],
  "eslint/max-nested-callbacks": [{ max: 3 }],
  "eslint/max-params": [{ max: 3 }],
  "eslint/max-statements": [{ max: 15 }],
} as const;

/** Where a test is, by the smells' own globs: they've never been counted there. */
const TESTS = ["**/tests/**", "**/e2e/**", "**/*.test.ts", "**/*.spec.ts"];
/** Read in tests alone, as bfg has it: it's of a test file's own top. */
const IN_TESTS_ALONE = "vitest/require-hook";

const SETTINGS: ReadonlyMap<unknown, readonly unknown[]> = new Map(
  Object.entries({ ...BFG_NAMED, ...OWN_NAMED, ...SMELLS }),
);
const settingOf = (rule: unknown): ["warn", ...unknown[]] => [
  "warn",
  ...(SETTINGS.get(rule) ?? []),
];
const atWarn = (rules: readonly unknown[]) =>
  Object.fromEntries(rules.map((rule) => [String(rule), settingOf(rule)]));

const NOT_IN_TESTS = [...Object.keys(SMELLS), ...IN_SOURCE_ALONE];
/** Turned on by an override, where each is read. */
const PLACED: ReadonlySet<unknown> = new Set([...NOT_IN_TESTS, IN_TESTS_ALONE, NOT_IN_BRANDS]);

export const DAILY_LINT_PLUGINS = ["oxlint-plugin-complexity", ...OWN_PLUGINS];

export const DAILY_LINT_RULES = atWarn(
  DAILY_RULES.map(({ rule }) => rule).filter((rule) => !PLACED.has(rule)),
);

/** A rule is on where it's read, and never off: a config that turns one off needs devalbo's row (slice-040). */
export const DAILY_LINT_OVERRIDES = [
  { files: ["**/*"], excludeFiles: TESTS, rules: atWarn(NOT_IN_TESTS) },
  { files: TESTS, rules: atWarn([IN_TESTS_ALONE]) },
  {
    files: ["**/*"],
    excludeFiles: ["packages/brands/**"],
    rules: atWarn([NOT_IN_BRANDS]),
  },
];
