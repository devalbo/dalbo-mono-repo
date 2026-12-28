import { defaultBranded, type FreeText, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { CheckReport, RepoPath } from "#src/report.ts";
import { repoPathSchema } from "#src/report.ts";

/** naked-types' contract, as types (slice-038b; cl-rv1, from its design, before it was built). */

const placeSchema = defaultBranded("PlaceInFile", z.int().positive()).schema();
/** One `string` or `number` written as a type. */
export const nakedTypeSchema = z.strictObject({
  file: repoPathSchema,
  line: placeSchema,
  column: placeSchema,
  word: z.enum(["string", "number"]),
});
export type NakedType = Inferred<typeof nakedTypeSchema>;

/** What `oxlint --format json` prints. */
export const lintOutputSchema = defaultBranded("LintOutput", z.string()).schema();
export type LintOutput = Inferred<typeof lintOutputSchema>;
/** A file the check holds, and its text, as git lists it: what the lint was asked to read. */
export const heldFileSchema = z.strictObject({
  file: repoPathSchema,
  text: defaultBranded("HeldText", z.string()).schema(),
});
export type HeldFile = Inferred<typeof heldFileSchema>;

/** The lint's findings, or why they can't be believed: never none found, where it didn't look. */
export type NakedIn = (
  output: LintOutput,
  held: readonly HeldFile[],
) =>
  | { readonly is: "read"; readonly found: readonly NakedType[] }
  | { readonly is: "not-read"; readonly report: CheckReport };

/** How many naked types a listed file has: never none, which would hide nothing and stay. */
export const nakedCountSchema = defaultBranded("NakedCount", z.int().positive()).schema();

/** `naked-types.approved.json`, parsed; refused whole, by throwing, where it isn't as Design 5 has it. */
export const listTextSchema = defaultBranded("NakedListText", z.string()).schema();
export type ListText = Inferred<typeof listTextSchema>;
export type NakedListIn = (text: ListText) => NakedList;
/** Each file and its count, and why where it has to have them: those only go down too. */
export interface NakedRow {
  readonly file: RepoPath;
  readonly naked: Inferred<typeof nakedCountSchema>;
  readonly forGood: FreeText | null;
}
export type NakedList = readonly NakedRow[];

/** The findings against the list; `held` is every file there is. */
export type NakedReport = (
  found: readonly NakedType[],
  held: readonly HeldFile[],
  list: NakedList,
) => CheckReport;
