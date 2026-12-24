import { BFG_NAMED } from "./bfgBase.ts";
import { DAILY_RULES } from "./dailyRules.ts";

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
  Object.entries({ ...BFG_NAMED, ...SMELLS }),
);
const atWarn = (rule: unknown): ["warn", ...unknown[]] => ["warn", ...(SETTINGS.get(rule) ?? [])];

export const DAILY_LINT_RULES = Object.fromEntries(
  DAILY_RULES.flatMap(({ rule }) => (rule === IN_TESTS_ALONE ? [] : [[rule, atWarn(rule)]])),
);

export const DAILY_LINT_OVERRIDES = [
  {
    files: TESTS,
    rules: {
      ...Object.fromEntries(Object.keys(SMELLS).map((rule) => [rule, "off" as const])),
      [IN_TESTS_ALONE]: "warn" as const,
    },
  },
];
