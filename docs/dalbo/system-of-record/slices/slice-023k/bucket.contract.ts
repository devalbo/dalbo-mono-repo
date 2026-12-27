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
 * for later analysis"). By cl-albo1, 2026-12-27, the fourth version: what each entry waits for, by devalbo. In `packages/lint/src/codeSmells/bucket/`, for `lint-counts` and `code-smells` both.
 */

const approvedBy = nonEmptyFreeText("who approved it, when, in their words");
const why = nonEmptyFreeText("why what it finds is for later");

/**
 * What an entry is for later for (devalbo, 2026-12-27: "do we have a type to limit the possibilities of the bucket?"). A kind of its own is added here, in the code, and nowhere else.
 *
 * - `scenario-style`: till there's a style settled for scenarios and their steps.
 * - `junk-drawer`: of no kind there is, with what's to be looked at, so whoever comes to it knows (devalbo: "a "junk drawer" type of bucket, too, which requires a
 *   dsecription to help with later analysis").
 */
export const laterForSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("scenario-style") }),
  z.strictObject({
    is: z.literal("junk-drawer"),
    toLookAt: nonEmptyFreeText("what's to be looked at, for whoever comes to it later"),
  }),
]);
export type LaterFor = Inferred<typeof laterForSchema>;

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
 * held, as any rule's.
 *
 * **In `lint-counts.approved.json` at `measured.forLater`,** a list, one a rule: a rule named twice is refused, and the list not written is an empty one. The rules are said in
 * the code too, as `countedBySmell` is, and the two compared: a rule or an option in one and not the other fails, `measured otherwise`, till `--today --raise --approved-by`.
 */
export const lintBucketedSchema = z.strictObject({
  rule: lintRuleNameSchema,
  letBy: letBySchema,
  laterFor: laterForSchema,
  why,
  approvedBy,
});
export type LintBucketed = Inferred<typeof lintBucketedSchema>;

/**
 * A smell all of whose finds are for later. **In `code-smells.approved.json` at `forLater`,** beside `rows`: a smell named twice is refused, and the list not written is an empty
 * one, as it is when this lands. **Its home is `codeSmells.contract.ts`,** as that list's own schema needs it; `SmellBucketed` is here.
 */
export const smellBucketedSchema = z.strictObject({
  smell: smellSchema,
  laterFor: laterForSchema,
  why,
  approvedBy,
});
export type SmellBucketed = Inferred<typeof smellBucketedSchema>;

/**
 * Each find is in one of the two, never in both and never in neither. `plain` is the rule's finds without `letBy`, `let` those with it: what's in `plain` and not in `let`,
 * by file and by where in it, is `later`. `lintParted` and `smellsParted`, in `bucket/parted.ts`. **One in `let` that isn't in `plain` is thrown,** as our own fault: options that make a rule find more aren't for this.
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
 * `laterLines`, in `bucket/said.ts`. `pnpm counts:for-later`, `packages/lint/bin/countsForLater.ts`, which takes a root as the other two do: by what it's for later for, the junk drawer last and each of its with what's to be looked at: each rule or smell with its count and why, the most first; under it each file with its own. `--of <rule or smell>` for one, with each line; one with nothing for later says so in a line. It ends 0 whatever
 * it found, and 2 where oxlint couldn't run, or for a name that's neither a rule nor a smell, with the usage. `lint-counts` and `code-smells` end with how many are for later, and that command.
 */
export type LaterLines = (
  later: readonly (LintSite | SmellSite)[],
  bucketed: readonly (LintBucketed | SmellBucketed)[],
) => readonly ShownWords[];
