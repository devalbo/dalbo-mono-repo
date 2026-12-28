import { z } from "zod";
import { repoIdSchema } from "#src/stores/storeWhere.ts";
import {
  agentNameSchema,
  blobSchema,
  branchNameSchema,
  commitSchema,
  docLocationSchema,
  runIdSchema,
  sliceIdSchema,
  slikIdSchema,
  stillOpenFreeTextSchema,
  timestampSchema,
} from "./brands.ts";
import { noCheckRunReasonSchema, planPartNameSchema, workPartSchema } from "./lists.ts";
import { exactlyOne } from "./rules.ts";

/** Plans, and work done: a plan's parts written and approved, work done and accepted (`data/plans-and-work.md`). */

const OF_A_SLICE = { repoId: repoIdSchema, atTime: timestampSchema, sliceId: sliceIdSchema };

/** Where work stands: its branch and commit, its check run or why none, and what's still open. */
const WORK = {
  sliceBranchName: branchNameSchema,
  atCommit: commitSchema,
  checkRunId: runIdSchema.nullable(),
  noCheckRunReason: noCheckRunReasonSchema.nullable(),
  stillOpen: stillOpenFreeTextSchema.nullable(),
  saidInSlikId: slikIdSchema.nullable(),
};

/** A check run, or the reason there's none: exactly one. */
export const ONE_RUN_OR_REASON = {
  message: "work names its check run or why there's none, exactly one",
};

export const PLANS_AND_WORK_KINDS = {
  planPartWritten: z.strictObject({
    ...OF_A_SLICE,
    planPartName: planPartNameSchema,
    docLocation: docLocationSchema,
    docBlob: blobSchema,
    planAuthor: agentNameSchema,
  }),
  planApproved: z.strictObject({
    ...OF_A_SLICE,
    planPartName: planPartNameSchema,
    docBlob: blobSchema,
    atCommit: commitSchema,
  }),
  workDone: z
    .strictObject({ ...OF_A_SLICE, workPart: workPartSchema, ...WORK })
    .refine((row) => exactlyOne(row.checkRunId, row.noCheckRunReason), ONE_RUN_OR_REASON),
  workAccepted: z
    .strictObject({ ...OF_A_SLICE, ...WORK })
    .refine((row) => exactlyOne(row.checkRunId, row.noCheckRunReason), ONE_RUN_OR_REASON),
} as const;
