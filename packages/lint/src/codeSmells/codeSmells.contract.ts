import { counted, defaultBranded, type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { commitSchema } from "dalbo-facts";
import { type CheckReport, packageFolderSchema } from "dalbo-limits";
import { z } from "zod";
import { laterForSchema } from "#src/codeSmells/bucket/bucket.contract.ts";
import { approvalSchema, approvedListSchema } from "#src/counts/held/listsHeld.contract.ts";
import { approvedBy } from "#src/counts/listRows.ts";

/**
 * slice-023a: code smells, counted in a list that only goes down, and their trend. By cl-albo1, 2026-12-24, from the
 * plan devalbo approved 2026-12-22, and bfg-mono-repo's `ratchets/codeSmells/` at 7ce6e0de0. In
 * `packages/lint/src/codeSmells/`, the package this slice makes.
 */

/** Every smell counted, each the plugin's rule of the same name: bfg's 24 but `raw-type`, which `naked-types` holds, and `folder-reach`, retired in slice-023l. */
export const smellSchema = z.enum([
  "unknown",
  "any",
  "satisfies",
  "cast",
  "as-const",
  "non-null",
  "ts-suppression",
  "lint-disable",
  "loose-shape",
  "mutable",
  "untyped-argument",
  "deep-import",
  "parent-import",
  "subfolder-import",
  "stray-re-export",
  "default-export",
  "let",
  "hand-narrowing",
  "aaa-crowded",
  "no-aaa",
  "near-file-cap",
  "near-function-cap",
]);
export type Smell = Inferred<typeof smellSchema>;
/** A test's file is in `tests`: under `tests/`, `shared-test/` or `fixtures/`, or named `*.test.*`. Everything else is `src`.
 * distinct set: the folders `sizes` holds are `src/` and `tests/` themselves, and a smell's `tests` has more in it. */
export const smellPartSchema = z.enum(["src", "tests"]);
/** One of the packages, or `.`, the root, for a file in none. */
export const smellPackageSchema = z.union([packageFolderSchema, z.literal(".")]);
export const siteFileSchema = defaultBranded("SiteFile", z.string().min(1)).schema();

const some = counted("how many of a smell, one or more", z.number().int().positive());
const total = counted("how many smells", z.number().int().nonnegative());

export const smellRowSchema = z.strictObject({
  package: smellPackageSchema,
  part: smellPartSchema,
  smell: smellSchema,
  /** At none, the row goes. */
  most: some,
  /** On a row raised since the list was made. */
  approvedBy: approvalSchema.optional(),
});
export type SmellRow = Inferred<typeof smellRowSchema>;
/** A smell all of whose finds are for later (slice-023k). None is there now. */
export const smellBucketedSchema = z.strictObject({
  smell: smellSchema,
  laterFor: laterForSchema,
  why: nonEmptyFreeText("why what it finds is for later"),
  approvedBy: approvalSchema,
});
/** `code-smells.approved.json`, at the root. Rows by package, then part, then smell, in byte order. */
export const codeSmellsListSchema = z.strictObject({
  note: approvedListSchema.shape.note,
  approvedBy: approvedListSchema.shape.approvedBy,
  /** None in a list kept before slice-023k. */
  forLater: z
    .array(smellBucketedSchema)
    .refine(
      (each) => new Set(each.map(({ smell }) => smell)).size === each.length,
      "a smell is for later once",
    )
    .default([]),
  rows: z.array(smellRowSchema),
});
export type CodeSmellsList = Inferred<typeof codeSmellsListSchema>;
/** The smells there were, and aren't now: only a list kept before they went names one (slice-023l). */
const goneSmellSchema = z.enum(["folder-reach"]);
/** A row of the list as it was at an earlier commit. */
export const keptRowSchema = smellRowSchema.extend({
  smell: z.union([smellSchema, goneSmellSchema]),
});
export type KeptRow = Inferred<typeof keptRowSchema>;
/**
 * The list as any commit has it, for its counts alone. A smell that's gone is read (slice-023l), and so is a row whose approval was a sentence, as
 * each was before slice-047d: it's nobody's in particular, so the row is given with none. What's beside the rows is passed over, as its forms change too.
 */
export const keptListSchema = z.object({
  rows: z
    .array(keptRowSchema.extend({ approvedBy }))
    .transform((rows) =>
      rows.map(({ approvedBy: by, ...row }) => (by === null ? row : { ...row, approvedBy: by })),
    ),
});
export type KeptList = Inferred<typeof keptListSchema>;

/** One smell, where it is. */
export const smellSiteSchema = z.strictObject({
  package: smellPackageSchema,
  part: smellPartSchema,
  smell: smellSchema,
  file: siteFileSchema,
  line: counted("the line a site starts on", z.number().int().positive()),
});
export type SmellSite = Inferred<typeof smellSiteSchema>;

/**
 * Today's sites against the list. Passes when each count is its row's. Refused: a count past its row, naming each site;
 * one under it, saying what to lower it to, or to take it out; a row listed twice.
 */
export type SmellsJudged = (sites: readonly SmellSite[], list: CodeSmellsList) => CheckReport;
/**
 * The list brought to today's counts, and each row that would have to rise, which is never done unasked (cl-ops1/391#1).
 *
 * - **`pnpm lists:today`** lowers rows and takes out those at none. Where any would rise it changes nothing of this list, names each, and exits 1.
 * - **With `--raise code-smells`** and an approval it raises those too, each with the approval as its `approvedBy`.
 * - **No list there yet:** the same makes it, every row at today's count.
 */
export type ListToday = (
  sites: readonly SmellSite[],
  list: CodeSmellsList | null,
) => { readonly lowered: CodeSmellsList | null; readonly wouldRise: readonly SmellRow[] };

/** What a land on `main` did to the counts; the words are bfg's, and what each covers is in the plan, Design 1. */
export const landingKindSchema = z.enum(["code", "classification", "mixed", "unreadable"]);
const landingWithCountsSchema = z.strictObject({
  commit: commitSchema,
  kind: landingKindSchema.exclude(["unreadable"]),
  /** Summed over the rows that rose, and those that fell: never one taken from the other. */
  added: total,
  removed: total,
});
export const landingSmellsSchema = z.discriminatedUnion("kind", [
  landingWithCountsSchema,
  z.strictObject({
    commit: commitSchema,
    kind: z.literal("unreadable"),
    why: nonEmptyFreeText("why its list couldn't be read"),
  }),
]);
/** What the dailies' part prints, one JSON object, kept in the day's file. */
export const codeSmellsDailySchema = z.strictObject({
  commit: commitSchema,
  total,
  rows: z.array(smellRowSchema),
  /** The commit the last daily read, or null at the first. */
  since: commitSchema.nullable(),
  /** Oldest first, each counted once. */
  landings: z.array(landingSmellsSchema),
  raised: z.array(z.strictObject({ row: keptRowSchema, from: total, commit: commitSchema })),
  opportunities: z.strictObject({
    /** The rows at 1 or 2. */
    nearlyGone: z.array(smellRowSchema),
    /** The ten largest. */
    largest: z.array(smellRowSchema),
    /** Each package with over half of a smell. */
    concentrated: z.array(
      z.strictObject({
        smell: smellSchema,
        package: smellPackageSchema,
        percent: counted("its share of the smell, of 100", z.number().int().min(51).max(100)),
      }),
    ),
  }),
  line: nonEmptyFreeText("the dailies' last line for the smells"),
});
export type CodeSmellsDaily = Inferred<typeof codeSmellsDailySchema>;
/** Exits: the check, 0 within the list, 1 not, 2 when oxlint or git couldn't run; the daily's part, 0 with the object, else 2. */
