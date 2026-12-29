import {
  type CheckCount,
  type CheckExit,
  counted,
  defaultBranded,
  type Inferred,
  type ShownWords,
} from "dalbo-brands";
import { z } from "zod";
import { lintBucketedSchema } from "#src/codeSmells/bucket/bucket.contract.ts";
import {
  smellPackageSchema,
  smellPartSchema,
  smellSchema,
} from "#src/codeSmells/codeSmells.contract.ts";
import { approvalSchema, approvedListSchema } from "#src/counts/held/listsHeld.contract.ts";
import { type LintRule, lintRuleNameSchema } from "#src/lintCounts/lintCounts.contract.ts";

/**
 * slice-023b1: what oxlint's design rules flag only goes down. By cl-albo1, 2026-12-24. In
 * `packages/lint/src/codeSmells/lintRatchet/`, beside slice-023a's list, over slice-023b's counts, whose rules it holds; its packages and parts are slice-023a's.
 */

/** A design rule's most in one package's `src` or `tests`. A layout rule has no row: the daily has them as one number. */
export const lintRowSchema = z.strictObject({
  rule: lintRuleNameSchema,
  package: smellPackageSchema,
  part: smellPartSchema,
  /** At none, the row goes. */
  most: counted("how many a rule flags there, one or more", z.number().int().positive()),
  /** On a row raised since the list was made. */
  approvedBy: approvalSchema.optional(),
});
export type LintRow = Inferred<typeof lintRowSchema>;

/** A rule's options, whatever JSON they are. */
const lintSettingSchema = z.json();
/** What the counts are measured by: a change here moves them with no code better or worse (cl-rp1/499#2). */
export const lintMeasuredSchema = z.strictObject({
  /** Every design rule, by name, with its options as the config has them; null for one with none. */
  designRules: z.record(lintRuleNameSchema, lintSettingSchema),
  /**
   * Each design rule that a smell of `code-smells` counts already, with that smell: `closed-sets/no-unexplained-as-const`, by `as-const`. It has
   * no row here and needn't be an error, so each find has one home. It's in `measured`, so naming another asks devalbo's word (cl-ops1/820).
   */
  countedBySmell: z.record(lintRuleNameSchema, smellSchema),
  /** Each rule some of whose finds are for later, and what lets those by (slice-023k). */
  forLater: z
    .array(lintBucketedSchema)
    .refine(
      (each) => new Set(each.map(({ rule }) => rule)).size === each.length,
      "a rule is for later once",
    )
    .default([]),
  /** What the config leaves out, each pattern as written, in byte order. */
  leftOut: z.array(defaultBranded("LeftOutPattern", z.string().min(1)).schema()),
});
/** `Inferred` goes all the way down, and JSON has no bottom: so a setting's type is zod's own, here and in the list. */
export interface LintMeasured extends Omit<Inferred<typeof lintMeasuredSchema>, "designRules"> {
  readonly designRules: Readonly<Record<LintRule, z.input<typeof lintSettingSchema>>>;
}

/** `lint-counts.approved.json`, at the root. Rows by rule, then package, then part, in byte order. */
export const lintListSchema = z.strictObject({
  note: approvedListSchema.shape.note,
  approvedBy: approvedListSchema.shape.approvedBy,
  /** On what's measured, changed since the list was made: the last change's. */
  measuredApprovedBy: approvalSchema.optional(),
  measured: lintMeasuredSchema,
  rows: z.array(lintRowSchema),
});
export interface LintList extends Omit<Inferred<typeof lintListSchema>, "measured"> {
  readonly measured: LintMeasured;
}

/** One place a design rule flags. */
export const lintSiteSchema = z.strictObject({
  rule: lintRuleNameSchema,
  package: smellPackageSchema,
  part: smellPartSchema,
  file: defaultBranded("LintedFile", z.string().min(1)).schema(),
  line: counted("the line it's on", z.number().int().positive()),
});
export type LintSite = Inferred<typeof lintSiteSchema>;

/** What's measured by now, and the design rules `oxlint.config.ts` holds as errors. */
export interface LintNow {
  readonly measured: LintMeasured;
  readonly errors: readonly LintRow["rule"][];
}
/**
 * Today's sites against the list. `exit` is 0 when each count is its row's. Refused: a count past its row, or with none, naming
 * the rule, the package, the part and each place; one under it, saying what to lower it to, or to take it out; a row listed twice; a
 * row for a rule that `oxlint.config.ts` has as an error, or that isn't marked `design`; a design rule with no row that isn't
 * an error there (cl-rp1/499#3) nor in `countedBySmell`; one in `countedBySmell` that has a row, or that isn't a design rule; and anything measured otherwise than the list says, each difference named.
 *
 * It can't see one taken out and another put in, in the same row.
 */
export type LintJudged = (
  sites: readonly LintSite[],
  now: LintNow,
  list: LintList,
) => {
  /** 2, couldn't look, is the command's to say, before it has any sites to judge. */
  readonly exit: Exclude<CheckExit, 2>;
  readonly lines: readonly ShownWords[];
  /** Every site found, on the list or not, by rule and file, so a package's part's files add up to its row: slice-023h's, for `--json`. */
  readonly counts: readonly CheckCount[];
};

/**
 * The list brought to today's counts: `pnpm lists:today`, and `--raise lint-counts` with an approval, each as slice-023a's `ListToday` has it. A
 * row is never raised unasked, nor `measured` changed: each that would is in `wouldRise` or `measuredOtherwise`, and nothing is
 * written without an approval.
 */
export type LintListToday = (
  sites: readonly LintSite[],
  measured: LintMeasured,
  list: LintList | null,
) => {
  readonly lowered: LintList | null;
  readonly wouldRise: readonly LintRow[];
  readonly measuredOtherwise: readonly ShownWords[];
};
/** Exits: 0 within the list; 1 not, or where a row would rise unasked; 2 when oxlint couldn't run, or ran fewer rules than it should. */
