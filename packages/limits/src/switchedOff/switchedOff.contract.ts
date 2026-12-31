import {
  ABOVE_ROWS,
  approvalGivenSchema,
  counted,
  defaultBranded,
  type Inferred,
  nonEmptyFreeText,
  type ShownWords,
} from "dalbo-brands";
import { z } from "zod";
import { type CheckReport, repoPathSchema } from "#src/report.ts";

/**
 * slice-040: each check switched off in the code, and the approved list. By cl-albo1, 2026-12-23. In
 * `packages/limits/src/switchedOff/`. The build implements each type as `export const <name>: <Type> = …`, and imports
 * these schemas, never writes them again.
 */

export const SWITCHED_OFF_LIST = repoPathSchema.parse("switched-off-checks.approved.json");

/**
 * A lint rule, as it's written there. oxlint takes three names for one, `typescript/no-explicit-any`, `no-explicit-any` and
 * `@typescript-eslint/no-explicit-any` (tried, 1.98.0, cl-vk7/363): two names are two things, so a row never allows more
 * than it says. What follows `--` in a comment is its why, and no part of a name.
 */
export const lintRuleSchema = defaultBranded("LintRule", z.string().min(1)).schema();
export type LintRule = Inferred<typeof lintRuleSchema>;

/** What each kind switches off, where a row may say so: each kind names what its own tool can. */
const LINT_RULE_HIDDEN = { kind: z.literal("lint-rule-hidden"), rule: lintRuleSchema };
const TYPE_ERROR_HIDDEN = {
  kind: z.literal("type-error-hidden"),
  comment: z.literal("@ts-expect-error"),
};
const COVERAGE_HIDDEN = {
  kind: z.literal("coverage-hidden"),
  hides: z.enum(["next", "if", "else", "file", "start"]),
};
export const formatterSchema = z.enum(["oxfmt", "prettier"]);
const FORMAT_HIDDEN = { kind: z.literal("format-hidden"), tool: formatterSchema };
const LINT_RULE_OFF = { kind: z.literal("lint-rule-off"), rule: lintRuleSchema };

/** One thing switched off that a row could allow. */
export const listableSwitchOffSchema = z.discriminatedUnion("kind", [
  z.strictObject(LINT_RULE_HIDDEN),
  z.strictObject(TYPE_ERROR_HIDDEN),
  z.strictObject(COVERAGE_HIDDEN),
  z.strictObject(FORMAT_HIDDEN),
  z.strictObject(LINT_RULE_OFF),
]);
export type ListableSwitchOff = Inferred<typeof listableSwitchOffSchema>;

/** What no row can allow, whoever approves it. `every-lint-rule` is a disable comment that names no rule,
 * one with a `-- why` alone too. A comment opened by `/**` hides nothing from the lint or the formatter, so it isn't
 * found as theirs. It does hide from TypeScript and coverage, and is found, as `@ts-ignored` is. */
export const neverAllowedSchema = z.enum(["@ts-ignore", "@ts-nocheck", "every-lint-rule"]);
export type NeverAllowed = Inferred<typeof neverAllowedSchema>;

const lineSchema = counted("a line in a file, from 1", z.int().positive());
/** One found. A comment that names two rules is two. A coverage `stop` switches nothing off, so it isn't one. */
export const switchedOffFoundSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("listable"),
    file: repoPathSchema,
    line: lineSchema,
    what: listableSwitchOffSchema,
  }),
  z.strictObject({
    is: z.literal("never-allowed"),
    file: repoPathSchema,
    line: lineSchema,
    what: neverAllowedSchema,
  }),
]);
export type SwitchedOffFound = Inferred<typeof switchedOffFoundSchema>;

const APPROVED = {
  file: repoPathSchema,
  most: counted("how many of it the file may have", z.int().positive()),
  why: nonEmptyFreeText("why a check is switched off here"),
  approvedBy: approvalGivenSchema,
};
/** One approved row. */
export const switchedOffRowSchema = z.discriminatedUnion("kind", [
  z.strictObject({ ...LINT_RULE_HIDDEN, ...APPROVED }),
  z.strictObject({ ...TYPE_ERROR_HIDDEN, ...APPROVED }),
  z.strictObject({ ...COVERAGE_HIDDEN, ...APPROVED }),
  z.strictObject({ ...FORMAT_HIDDEN, ...APPROVED }),
  z.strictObject({ ...LINT_RULE_OFF, ...APPROVED }),
]);
export type SwitchedOffRow = Inferred<typeof switchedOffRowSchema>;
/** What a row allows, without its approval. */
export const allowedBy = (row: SwitchedOffRow): ListableSwitchOff =>
  listableSwitchOffSchema.parse(
    Object.fromEntries(Object.entries(row).filter(([name]) => !Object.hasOwn(APPROVED, name))),
  );
/** What a row and what's found meet by: one thing switched off, in one file. */
export const switchOffKey = (
  file: SwitchedOffFound["file"],
  what: ListableSwitchOff,
): SwitchOffKey => `${file}: ${Object.values(what).join(" ")}`;
type SwitchOffKey = `${SwitchedOffFound["file"]}: ${ReturnType<ShownWords["trim"]>}`;
/** One file and thing is listed once, or a row over it could hide one under: refused whole, naming both. */
const listedOnce = (rows: readonly SwitchedOffRow[], context: z.RefinementCtx): void => {
  const first = new Map<SwitchOffKey, SwitchedOffRow>();
  for (const [at, row] of rows.entries()) {
    const key = switchOffKey(row.file, allowedBy(row));
    const was = first.get(key);
    if (was === undefined) first.set(key, row);
    else
      context.addIssue({
        code: "custom",
        path: [at],
        message: `${key} is listed twice, at ${String(was.most)} and at ${String(row.most)}: each once`,
      });
  }
};
/** The list. */
export const switchedOffListSchema = z.strictObject({
  ...ABOVE_ROWS,
  rows: z.array(switchedOffRowSchema).superRefine(listedOnce),
});
export type SwitchedOffList = Inferred<typeof switchedOffListSchema>;

/** A file git lists, and its text. */
export const heldSourceSchema = z.strictObject({
  file: repoPathSchema,
  text: defaultBranded("SourceText", z.string()).schema(),
});
export type HeldSource = Inferred<typeof heldSourceSchema>;

/** What's switched off by a comment in one file; or that it doesn't parse, which is never "none found". */
export type SwitchedOffIn = (
  source: HeldSource,
) =>
  | { readonly is: "read"; readonly found: readonly SwitchedOffFound[] }
  | { readonly is: "not-parsed"; readonly report: CheckReport };

/** How strongly a rule is held, by each word oxlint takes for it. A word that's none of these fails, never passed over. */
export const ruleOffWordSchema = z.literal(["off", "allow", 0]);
export const ruleLevelSchema = z.union([
  ruleOffWordSchema,
  z.literal(["warn", 1, "error", "deny", 2]),
]);
/** A rule's level as a config sets it: alone, or first in a list with its options, which are read as JSON and left. */
export const ruleSettingSchema = z.union([
  ruleLevelSchema,
  z.tuple([ruleLevelSchema], z.json()).transform(([level]) => level),
]);
export type RuleSetting = Inferred<typeof ruleSettingSchema>;

/** A category of rules, as oxlint names it. */
export const lintCategorySchema = defaultBranded("LintCategory", z.string()).schema();
const rulesSchema = z.record(lintRuleSchema, ruleSettingSchema).optional();
/**
 * One of our oxlint configs, as loaded, its `overrides` with it. One with `extends` is refused: a rule turned off in what it extends
 * would go unseen, and none of ours has it (cl-rv1/496#4).
 */
export const lintConfigSchema = z.looseObject({
  extends: z.never().optional(),
  categories: z.record(lintCategorySchema, ruleLevelSchema).optional(),
  rules: rulesSchema,
  overrides: z.array(z.looseObject({ rules: rulesSchema })).optional(),
});
export type LintConfig = Inferred<typeof lintConfigSchema>;
/**
 * Each rule a config turns off, at the line its text names it. One the text doesn't name, as a rule a function gives, is
 * refused: a rule is only turned off where it can be read.
 */
export type RulesOffIn = (
  config: LintConfig,
  source: HeldSource,
) =>
  | { readonly is: "read"; readonly found: readonly SwitchedOffFound[] }
  | { readonly is: "not-in-text"; readonly report: CheckReport };
/** `correctness`, `suspicious` and `pedantic`, each at `error`: asked of the root's `oxlint.config.ts` alone. */
export type CategoriesHeld = (config: LintConfig) => CheckReport;

/**
 * Everything found, against the list. `@ts-expect-error` under a `tests/` or `shared-test/` folder needs no row and is
 * counted apart; anywhere else it needs one. `held` is every file git lists, `read` those that were: fewer fails.
 */
export type SwitchedOffJudged = (asked: SwitchedOffAsked) => CheckReport;
export interface SwitchedOffAsked {
  readonly found: readonly SwitchedOffFound[];
  readonly list: SwitchedOffList;
  readonly held: readonly HeldSource["file"][];
  readonly read: readonly HeldSource["file"][];
}
