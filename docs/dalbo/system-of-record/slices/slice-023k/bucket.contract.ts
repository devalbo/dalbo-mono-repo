import {
  counted,
  defaultBranded,
  type Inferred,
  nonEmptyFreeText,
  type ShownWords,
} from "dalbo-brands";
import { z } from "zod";
import { type SmellSite, smellSchema } from "#src/codeSmells/codeSmells.contract.ts";
import type { LintSite } from "#src/codeSmells/lintRatchet/lintRatchet.contract.ts";
import { lintRuleNameSchema } from "#src/lintCounts/lintCounts.contract.ts";

/**
 * slice-023k: what a check finds can be counted for later, and fail nothing (devalbo, 2026-12-27: "don't turn the rules off, just put them into a different bucket
 * for later analysis"). By cl-albo1, 2026-12-27, the second version. In `packages/lint/src/codeSmells/bucket/`, for `lint-counts` and `code-smells` both.
 */

const approvedBy = nonEmptyFreeText("who approved it, when, in their words");
const why = nonEmptyFreeText("why what it finds is for later");

/** A function by the name it's called by, one that's a method's among them: `Given`, `tester.run`. */
export const calledNameSchema = defaultBranded(
  "CalledName",
  z.string().regex(/^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*$/u),
).schema();
const names = z.array(calledNameSchema).min(1);
const mostArguments = counted("the most arguments a call may have", z.number().int().positive());
/** The four options there are to let a find by with, each oxlint's own. A rule to come with another adds it here. */
export const letBySchema = z.union([
  z.strictObject({ capIsNewExceptions: names }),
  z.strictObject({ allowedFunctionCalls: names }),
  z.strictObject({ additionalTestBlockFunctions: names }),
  z.strictObject({ maxArgs: mostArguments }),
]);

/**
 * A rule some of whose finds are for later: **those it no longer makes once it's given `letBy`, its own options as oxlint has them.** What it finds even so is
 * held, as any rule's. In `lint-counts.approved.json`'s `measured`, so it changes only by `--raise --approved-by`.
 */
export const lintBucketedSchema = z.strictObject({
  rule: lintRuleNameSchema,
  letBy: letBySchema,
  why,
  approvedBy,
});
export type LintBucketed = Inferred<typeof lintBucketedSchema>;

/** A smell all of whose finds are for later. In `code-smells.approved.json`; none as this lands, and slice-051 puts `folder-reach` there. */
export const smellBucketedSchema = z.strictObject({ smell: smellSchema, why, approvedBy });
export type SmellBucketed = Inferred<typeof smellBucketedSchema>;

/**
 * Each find is in one of the two, never in both and never in neither. `plain` is the rule's finds without `letBy`, `let` those with it: what's in `plain` and not in `let`,
 * by file and by where in it, is `later`. **One in `let` that isn't in `plain` is thrown,** as our own fault: options that make a rule find more aren't for this.
 */
export type Parted<Site> = { readonly held: readonly Site[]; readonly later: readonly Site[] };
export type LintParted = (
  plain: readonly PlacedSite[],
  let_: readonly PlacedSite[],
  bucketed: readonly LintBucketed[],
) => Parted<LintSite>;
/** A line may have two of a rule's finds, so where in the file is by oxlint's own span. */
export interface PlacedSite {
  readonly site: LintSite;
  readonly at: Offset;
}
const offsetSchema = counted("where in the file a find starts", z.number().int().nonnegative());
export type Offset = Inferred<typeof offsetSchema>;
export type SmellsParted = (
  sites: readonly SmellSite[],
  bucketed: readonly SmellBucketed[],
) => Parted<SmellSite>;

/**
 * How a count for later is named in `--json`, beside the rule's own: `for-later/eslint/new-cap`. So the history and `counts:trend` have it by name, and nobody subtracts.
 * Its `needsApproval` is false, as no row is asked for it.
 */
export const laterNameSchema = defaultBranded(
  "LaterName",
  z.string().regex(/^for-later\/[a-z@][\w@-]*(?:\/[a-z][\w-]*)?$/u),
).schema();
export type LaterName = Inferred<typeof laterNameSchema>;

/**
 * `pnpm counts:for-later`: each rule or smell with its count and why, the most first; under it each file with its own. `--of <rule>` for one, with each line. It ends 0 whatever
 * it found, and 2 where oxlint couldn't run. `lint-counts` and `code-smells` end with how many are for later, and that command.
 */
export type LaterLines = (
  later: readonly (LintSite | SmellSite)[],
  bucketed: readonly (LintBucketed | SmellBucketed)[],
) => readonly ShownWords[];
