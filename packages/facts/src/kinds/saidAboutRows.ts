import { z } from "zod";
import {
  becauseFreeTextSchema,
  blobSchema,
  blockIdSchema,
  commitSchema,
  docLocationSchema,
  labelledAtEntrySchema,
  referenceFreeTextSchema,
  rowIdSchema,
  sliceIdSchema,
  timestampSchema,
} from "./brands.ts";
import { labelSchema } from "#src/repoLists/listWords.ts";
import { rowKindSchema, settledHowSchema } from "./lists.ts";
import { setWhen } from "./rules.ts";

/** What's said about a row: labelled, blocked, unblocked, settled, a reference attached (`data/said-about-rows.md`). */

const ABOUT = { atTime: timestampSchema, aboutKind: rowKindSchema, aboutId: rowIdSchema };

export const SAID_ABOUT_ROWS_KINDS = {
  rowLabelled: z.strictObject({
    ...ABOUT,
    label: labelSchema,
    labelsBlob: blobSchema,
    labelledAtEntry: labelledAtEntrySchema,
    labelledBecause: becauseFreeTextSchema.nullable(),
  }),
  rowBlocked: z.strictObject({
    atTime: timestampSchema,
    blockedKind: rowKindSchema,
    blockedId: rowIdSchema,
    blockedByKind: rowKindSchema,
    blockedById: rowIdSchema,
    blockedBecause: becauseFreeTextSchema.nullable(),
  }),
  rowUnblocked: z.strictObject({
    atTime: timestampSchema,
    blockId: blockIdSchema,
    unblockedBecause: becauseFreeTextSchema,
  }),
  rowSettled: z
    .strictObject({
      ...ABOUT,
      settledHow: settledHowSchema,
      fixedInCommit: commitSchema.nullable(),
      movedToSliceId: sliceIdSchema.nullable(),
      duplicatesId: rowIdSchema.nullable(),
      settledBecause: becauseFreeTextSchema.nullable(),
    })
    .refine(
      (row) =>
        setWhen(row.fixedInCommit, row.settledHow === "fixed") &&
        setWhen(row.movedToSliceId, row.settledHow === "moved-to-a-slice") &&
        setWhen(row.duplicatesId, row.settledHow === "duplicate"),
      {
        error: "a row settled names the commit, slice or row of how it was settled, and no other",
      },
    )
    .refine(
      (row) =>
        !(row.settledHow === "dropped" || row.settledHow === "accepted") ||
        row.settledBecause !== null,
      { error: "a row dropped or accepted says why" },
    ),
  referenceAttached: z.strictObject({
    ...ABOUT,
    referenceLocation: docLocationSchema,
    referenceBlob: blobSchema.nullable(),
    referenceSaysWhat: referenceFreeTextSchema,
  }),
};
