import { defaultBranded, type FreeText, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { FiledRow } from "#src/reading/filedList.ts";
import { type LintOutput, placeInFileSchema, type RuleFound } from "#src/reading/ruleOutput.ts";
import type { CheckReport, RepoPath } from "#src/report.ts";
import { repoPathSchema } from "#src/report.ts";

/** naked-types' contract, as types (slice-038b; cl-rv1, from its design, before it was built). */

/** One `string` or `number` written as a type. */
export const nakedTypeSchema = z.strictObject({
  file: repoPathSchema,
  line: placeInFileSchema,
  column: placeInFileSchema,
  word: z.enum(["string", "number"]),
});
export type NakedType = Inferred<typeof nakedTypeSchema>;

/** A file the check holds, and its text, as git lists it: what the lint was asked to read. */
export const heldFileSchema = z.strictObject({
  file: repoPathSchema,
  text: defaultBranded("HeldText", z.string()).schema(),
});
export type HeldFile = Inferred<typeof heldFileSchema>;

/** The lint's findings, or why they can't be believed: never none found, where it didn't look. */
export type NakedIn = (output: LintOutput, held: readonly HeldFile[]) => RuleFound<NakedType>;

/** `naked-types.approved.json`, parsed; refused whole, by throwing, where it isn't as Design 5 has it. */
export const listTextSchema = defaultBranded("NakedListText", z.string()).schema();
export type ListText = Inferred<typeof listTextSchema>;
export type NakedListIn = (text: ListText) => NakedList;
/** Each file and its count, and why where it has to have them: those only go down too. */
export interface NakedRow {
  readonly file: RepoPath;
  readonly naked: FiledRow["most"];
  readonly forGood: FreeText | null;
}
export type NakedList = readonly NakedRow[];

/** The findings against the list; `held` is every file there is. */
export type NakedReport = (
  found: readonly NakedType[],
  held: readonly HeldFile[],
  list: NakedList,
) => CheckReport;
