import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  blobSchema,
  commitSchema,
  commandFreeTextSchema,
  docLocationSchema,
  sliceIdSchema,
  slikIdSchema,
  timestampSchema,
} from "../kinds/brands.ts";
import {
  ENDS_A_COMMAND,
  entryFromSchema,
  entryNumberSchema,
  ON_ONE_LINE,
  partSchema,
  readInSubjectFreeTextSchema,
} from "./actWords.contract.ts";
import { repoIdSchema } from "../stores/storeWhere.ts";
import { bothOrNeither, exactlyOne } from "../kinds/rules.ts";

/**
 * Goes in `packages/facts/src/acts/`.
 *
 * What an act's row is on, and the rules every one of them keeps (`acts.contract.ts`).
 */

export const OF_AN_ENTRY = {
  repoId: repoIdSchema,
  atTime: timestampSchema,
  slikId: slikIdSchema,
  entryNumber: entryNumberSchema,
  entryFrom: entryFromSchema,
};

/**
 * What a row is on: a slice's part, or a document, which has no step. `agreedBlob` is the blob of the text with the
 * record of the work left out (`AgreedText`), so an approval isn't put out of date by its own State line.
 */
export const SUBJECT = {
  sliceId: sliceIdSchema.nullable(),
  part: partSchema.nullable(),
  docLocation: docLocationSchema.nullable(),
  docBlob: blobSchema.nullable(),
  agreedBlob: blobSchema.nullable(),
  atCommit: commitSchema.nullable(),
  readInSubject: readInSubjectFreeTextSchema.nullable(),
};
const subjectSchema = z.object({ ...SUBJECT, entryFrom: entryFromSchema });
type SubjectFields = z.infer<typeof subjectSchema>;

/** One read in has its writer's words, and what they hold as written: a slice, a hash. Its part and file aren't worked out. */
const readInWhole = (row: SubjectFields): boolean =>
  row.readInSubject !== null &&
  row.part === null &&
  row.docLocation === null &&
  row.agreedBlob === null;
/** On nothing but, it may be, a slice: a finding not placed. */
export const onNoThing = (row: SubjectFields): boolean =>
  row.part === null &&
  row.docLocation === null &&
  row.docBlob === null &&
  row.agreedBlob === null &&
  row.atCommit === null &&
  row.readInSubject === null;
/** A part whole, its files not named: what's sent back when no one file is at fault. Of a text alone, which the command checks. */
export const onAWholePart = (row: SubjectFields): boolean =>
  row.sliceId !== null && row.part !== null && onNoThing({ ...row, part: null });

/**
 * A part's text has its file, both blobs, and its slice; its work, its slice and a commit; a document its file, and one
 * of the two hashes. Which of the two a part is, its workflow says, and the command holds it to that.
 */
export const onOneThing = (row: SubjectFields): boolean => {
  if (row.entryFrom === "read-in") return readInWhole(row);
  if (row.readInSubject !== null) return false;
  const blobs = row.docBlob !== null && row.agreedBlob !== null;
  const noBlob = row.docBlob === null && row.agreedBlob === null;
  if (row.part === null) {
    return (
      row.docLocation !== null &&
      exactlyOne(row.docBlob, row.atCommit) &&
      bothOrNeither(row.docBlob, row.agreedBlob)
    );
  }
  if (row.sliceId === null) return false;
  return row.docLocation === null ? noBlob && row.atCommit !== null : blobs;
};
export const ON_ONE_THING = {
  error: "a row is on a slice's text by its file and blobs, its work by a commit, or a document",
};

/** Every word of a row on one line, or the entry that shows it can't be written (cl-rv1/374#5). One read in is as it was. */
export const onOneLine = (row: { readonly entryFrom: Inferred<typeof entryFromSchema> }): boolean =>
  row.entryFrom === "read-in" ||
  Object.values(row).every((value) => typeof value !== "string" || ON_ONE_LINE.test(value));
export const ONE_LINE = { error: "an entry's words are one line" };

export const holdsNoEnd = (command: Inferred<typeof commandFreeTextSchema>): boolean =>
  !command.includes(ENDS_A_COMMAND);
