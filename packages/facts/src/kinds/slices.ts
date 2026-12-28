import { z } from "zod";
import { repoIdSchema } from "#src/stores/storeWhere.ts";
import {
  agentNameSchema,
  becauseFreeTextSchema,
  blobSchema,
  branchNameSchema,
  commitSchema,
  docLocationSchema,
  noteFreeTextSchema,
  planSourceSchema,
  sliceIdSchema,
  sliceNameSchema,
  timestampSchema,
} from "./brands.ts";
import { sliceStateWordSchema, workflowNameSchema } from "#src/repoLists/listWords.ts";
import { stateReasonSchema } from "./lists.ts";
import { bothOrNeither } from "./rules.ts";

/** Slices: a piece of work, added, owned, started, and where it stands (`data/slices.md`). */

/** What every slice row holds: its repo, and when. */
const OF_A_SLICE = { repoId: repoIdSchema, atTime: timestampSchema, sliceId: sliceIdSchema };

export const SLICE_KINDS = {
  sliceAdded: z.strictObject({
    ...OF_A_SLICE,
    sliceName: sliceNameSchema,
    parentSliceId: sliceIdSchema.nullable(),
  }),
  sliceStateSet: z.strictObject({
    ...OF_A_SLICE,
    sliceState: sliceStateWordSchema,
    stateReason: stateReasonSchema.nullable(),
    atCommit: commitSchema.nullable(),
    note: noteFreeTextSchema.nullable(),
  }),
  sliceOwnerSet: z.strictObject({
    ...OF_A_SLICE,
    sliceOwner: agentNameSchema,
    note: noteFreeTextSchema.nullable(),
  }),
  sliceStartedOnBranch: z
    .strictObject({
      ...OF_A_SLICE,
      sliceBranchName: branchNameSchema,
      startsFromBranchName: branchNameSchema,
      docLocation: docLocationSchema.nullable(),
      docBlob: blobSchema.nullable(),
      planDraftedIn: planSourceSchema.nullable(),
    })
    .refine((row) => bothOrNeither(row.docLocation, row.docBlob), {
      error: "a start's plan has both its location and its blob, or neither",
    }),
  sliceWorkflowSet: z.strictObject({
    ...OF_A_SLICE,
    workflowName: workflowNameSchema,
    workflowsBlob: blobSchema,
    guardsBlob: blobSchema.nullable(),
    changedBecause: becauseFreeTextSchema.nullable(),
  }),
  branchMergedIntoSlice: z.strictObject({
    ...OF_A_SLICE,
    mergedInBranchName: branchNameSchema,
  }),
};
