import { defaultBranded, type FreeText, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { CheckReport, RepoPath } from "../../../src/report.ts";
import { repoPathSchema } from "../../../src/report.ts";

/**
 * What slice-038's checks, NAKED-01 to 04, ask of the build, as types (cl-rv1, from its design, before it's built). The
 * names can be put otherwise: only the imports of the tests change.
 */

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
/** A file the check holds, and its text, as git lists it: what the lint was asked to read. */
export const heldFileSchema = z.strictObject({
  file: repoPathSchema,
  text: defaultBranded("HeldText", z.string()).schema(),
});
export type HeldFile = Inferred<typeof heldFileSchema>;

/** The lint's findings, or why they can't be believed: never none found, where it didn't look. */
export type NakedIn = (
  output: Inferred<typeof lintOutputSchema>,
  held: readonly HeldFile[],
) =>
  | { readonly is: "read"; readonly found: readonly NakedType[] }
  | { readonly is: "not-read"; readonly report: CheckReport };

/** `naked-types.approved.json`, parsed; refused whole, by throwing, where it isn't as Design 5 has it. */
export const listTextSchema = defaultBranded("NakedListText", z.string()).schema();
export type NakedListIn = (text: Inferred<typeof listTextSchema>) => NakedList;
/** Each file and its count, and why where it has to have them: those only go down too. */
export type NakedList = readonly {
  readonly file: RepoPath;
  readonly naked: number;
  readonly forGood: FreeText | null;
}[];

/** The findings against the list; `held` is every file there is. */
export type NakedReport = (
  found: readonly NakedType[],
  held: readonly HeldFile[],
  list: NakedList,
) => CheckReport;
