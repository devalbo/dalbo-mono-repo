import { z } from "zod";
import { repoIdSchema } from "#src/stores/storeWhere.ts";
import {
  agentNameSchema,
  becauseFreeTextSchema,
  blobSchema,
  branchNameSchema,
  commitSchema,
  docLocationSchema,
  mergeRequestIdSchema,
  noteFreeTextSchema,
  runIdSchema,
  sliceIdSchema,
  timestampSchema,
} from "./brands.ts";
import { mergeRiskSchema, noCheckRunReasonSchema, reviewVerdictSchema } from "./lists.ts";
import { ONE_RUN_OR_REASON } from "./plansAndWork.ts";
import { bothOrNeither, exactlyOne } from "./rules.ts";

/** Merges: a slice's branch asked to be merged, its review asked for and given (`data/merges.md`). */

export const MERGE_KINDS = {
  mergeRequested: z
    .strictObject({
      repoId: repoIdSchema,
      atTime: timestampSchema,
      sliceId: sliceIdSchema,
      sliceBranchName: branchNameSchema,
      atCommit: commitSchema,
      mergeRisk: mergeRiskSchema,
      checkRunId: runIdSchema.nullable(),
      noCheckRunReason: noCheckRunReasonSchema.nullable(),
      behindBecause: becauseFreeTextSchema.nullable(),
      note: noteFreeTextSchema.nullable(),
    })
    .refine((row) => exactlyOne(row.checkRunId, row.noCheckRunReason), ONE_RUN_OR_REASON),
  mergeReviewAsked: z.strictObject({
    atTime: timestampSchema,
    mergeRequestId: mergeRequestIdSchema,
    reviewerAsked: agentNameSchema,
    askedBecause: becauseFreeTextSchema.nullable(),
  }),
  mergeReviewed: z
    .strictObject({
      atTime: timestampSchema,
      mergeRequestId: mergeRequestIdSchema,
      readFromCommit: commitSchema,
      atCommit: commitSchema,
      reviewVerdict: reviewVerdictSchema,
      docLocation: docLocationSchema.nullable(),
      docBlob: blobSchema.nullable(),
      note: noteFreeTextSchema.nullable(),
    })
    .refine((row) => bothOrNeither(row.docLocation, row.docBlob), {
      error: "a review's document has both its location and its blob, or neither",
    }),
} as const;
