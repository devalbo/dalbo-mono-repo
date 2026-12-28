import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { optionsLetBy } from "#src/codeSmells/bucket/bucketed.ts";
import { AT_NONE } from "./atNone.ts";
import { BFG_NAMED, BFG_PLUGINS } from "./bfgBase.ts";
import { DAILY_RULES } from "./dailyRules.ts";
import { type LintRule, lintRuleNameSchema } from "./lintCounts.contract.ts";
import { IN_SOURCE_ALONE, NOT_IN_BRANDS, OWN_NAMED, OWN_PLUGINS } from "./ownPlugins.ts";

/** What `oxlint.dailies.config.ts` turns on, and where (slice-023b): every rule of the list, at warn. And what `oxlint.config.ts` holds of them as errors,
 * each at the same settings and in the same places (slice-023b1). */

/** The seven the dailies counted before, at the numbers they had, for the trend to go on. */
export const SMELLS = {
  "eslint/complexity": [{ max: 8 }],
  "eslint/max-depth": [{ max: 3 }],
  "eslint/max-lines": [{ max: 200, skipBlankLines: true, skipComments: true }],
  "eslint/max-lines-per-function": [{ max: 30, skipBlankLines: true, skipComments: true }],
  "eslint/max-nested-callbacks": [{ max: 3 }],
  "eslint/max-params": [{ max: 3 }],
  "eslint/max-statements": [{ max: 15 }],
};

/** Where a test is, by the smells' own globs: they've never been counted there. */
const TESTS = ["**/tests/**", "**/e2e/**", "**/*.test.ts", "**/*.spec.ts"];
/** Read in tests alone, as bfg has it: it's of a test file's own top. */
const IN_TESTS_ALONE = lintRuleNameSchema.parse("vitest/require-hook");

const optionsSchema = z.array(z.json());
type Options = z.input<typeof optionsSchema>;
const SETTINGS: ReadonlyMap<LintRule, Readonly<Options>> = new Map(
  Object.entries({ ...BFG_NAMED, ...OWN_NAMED, ...SMELLS }).map(([rule, settings]) => [
    lintRuleNameSchema.parse(rule),
    settings,
  ]),
);

const NOT_IN_TESTS: readonly LintRule[] = [
  ...z.array(lintRuleNameSchema).parse(Object.keys(SMELLS)),
  ...IN_SOURCE_ALONE,
];
/** Turned on by an override, where each is read. */
const PLACED: ReadonlySet<LintRule> = new Set([...NOT_IN_TESTS, IN_TESTS_ALONE, NOT_IN_BRANDS]);

const levelSchema = z.enum(["warn", "error"]);
type Level = Inferred<typeof levelSchema>;
/** A rule's setting, as oxlint's config takes it: its level, then its options. */
type Setting = [Level, ...Options];
/** One held as an error has what lets by those of its finds that are for later (slice-023k); at warn it finds them all, for the daily's trend. */
const at = (level: Level, rules: readonly LintRule[]) =>
  Object.fromEntries(
    rules.map((rule): readonly [LintRule, Setting] => [
      rule,
      [
        level,
        ...(level === "error"
          ? optionsLetBy(rule, SETTINGS.get(rule) ?? [])
          : (SETTINGS.get(rule) ?? [])),
      ],
    ]),
  );

/** A package's fixtures, made to go against a check: the dailies' config leaves them out whole. */
const FIXTURES = "packages/*/fixtures/**";

/** Each of `rules` that's read in some places alone, on there. */
const placed = (
  level: Level,
  rules: ReadonlySet<LintRule>,
  leftOut: readonly (typeof FIXTURES)[],
) => {
  const on = (some: readonly LintRule[]) =>
    at(
      level,
      some.filter((rule) => rules.has(rule)),
    );
  return [
    { files: ["**/*"], excludeFiles: [...TESTS, ...leftOut], rules: on(NOT_IN_TESTS) },
    {
      files: TESTS,
      ...(leftOut.length === 0 ? {} : { excludeFiles: [...leftOut] }),
      rules: on([IN_TESTS_ALONE]),
    },
    {
      files: ["**/*"],
      excludeFiles: ["packages/brands/**", ...leftOut],
      rules: on([NOT_IN_BRANDS]),
    },
  ];
};
const everywhere = (rules: readonly LintRule[]) => rules.filter((rule) => !PLACED.has(rule));

/** oxlint's own plugins, by name. */
export const DAILY_LINT_BUILT_IN = [...BFG_PLUGINS];
export const DAILY_LINT_PLUGINS = ["oxlint-plugin-complexity", ...OWN_PLUGINS];

const NAMED = DAILY_RULES.map(({ rule }) => rule);
export const DAILY_LINT_RULES = at("warn", everywhere(NAMED));

/** A rule is on where it's read, and never off: a config that turns one off needs devalbo's row (slice-040). */
export const DAILY_LINT_OVERRIDES = placed("warn", new Set(NAMED), []);

type AtNoneBlock = ReturnType<typeof placed>[number] & {
  readonly plugins: typeof DAILY_LINT_BUILT_IN;
};
type AtNoneBlocks = ReturnType<typeof Array.of<AtNoneBlock>>;

/**
 * Rules at none as `oxlint.config.ts` takes them: each an error, wherever the dailies read it. Each block names the plugins, as the check's
 * config has fewer, and a rule of one that isn't on is left out with nothing said.
 */
export const heldAtNone = (rules: readonly LintRule[]): AtNoneBlocks =>
  [
    { files: ["**/*"], excludeFiles: [FIXTURES], rules: at("error", everywhere(rules)) },
    ...placed("error", new Set(rules), [FIXTURES]),
  ]
    .filter(({ rules: on }) => Object.keys(on).length > 0)
    .map((block) => ({ ...block, plugins: DAILY_LINT_BUILT_IN }));
/**
 * Whose rules those are, each by its whole path, so a config that takes the check's from another folder finds them. The complexity plugin is
 * known by name alone, and none of its is at none: once one is, oxlint won't start till it's named here.
 */
export const AT_NONE_PLUGINS = [...OWN_PLUGINS];
export const AT_NONE_OVERRIDES = heldAtNone(AT_NONE);
