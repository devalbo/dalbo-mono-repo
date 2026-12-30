import { ABOVE_ROWS, approvalGivenSchema, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { readJson, type ReadText } from "#src/reading/ports.ts";
import { repoPathSchema } from "#src/report.ts";
import { rowSchema, type SubjectRow } from "./subjects.contract.ts";

/** subject-uses' approved list, read (slice-049c, Design 5): a row a pair, whole or not at all. */

export const LIST_FILE = repoPathSchema.parse("subject-uses.approved.json");

/** A row's own approval is `lists-held`'s to read: here it only has to be one. */
const listedSchema = z
  .looseObject({ approvedBy: approvalGivenSchema.optional() })
  .transform(({ approvedBy: _approvedBy, ...row }) => row)
  .pipe(rowSchema);

const listSchema = z.strictObject({
  ...ABOVE_ROWS,
  rows: z
    .array(listedSchema)
    .refine(
      (rows) => new Set(rows.map(({ subject, uses }) => `${subject} ${uses}`)).size === rows.length,
      { error: "a pair is there once" },
    ),
});

/** The list's rows, or why it can't be read. */
export type ListRead =
  | { readonly is: "read"; readonly rows: readonly SubjectRow[] }
  | { readonly is: "not-read"; readonly why: ShownWords };

export const listIn = (readText: ReadText): ListRead => {
  const read = readJson(readText, LIST_FILE, listSchema);
  return read.kind === "read"
    ? { is: "read", rows: read.value.rows }
    : { is: "not-read", why: shownWords(`✗ ${read.why}`) };
};
