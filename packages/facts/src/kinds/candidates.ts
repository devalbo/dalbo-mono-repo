import { z } from "zod";
import { repoIdSchema } from "#src/stores/storeWhere.ts";
import {
  becauseFreeTextSchema,
  branchNameSchema,
  candidateIdSchema,
  commitSchema,
  errorFreeTextSchema,
  mergeMessageFreeTextSchema,
  mergeRequestIdSchema,
  runIdSchema,
  timestampSchema,
} from "./brands.ts";
import { landingOutcomeSchema } from "./lists.ts";

/** Candidates: merges gathered on a branch, built, checked and landed (`data/candidates.md`). */

const OF_A_CANDIDATE = { atTime: timestampSchema, candidateId: candidateIdSchema };

export const CANDIDATE_KINDS = {
  candidateProposed: z.strictObject({
    repoId: repoIdSchema,
    atTime: timestampSchema,
    targetBranchName: branchNameSchema,
    targetBaseCommit: commitSchema,
    candidateBranchName: branchNameSchema,
    mergeMessage: mergeMessageFreeTextSchema,
    retriesCandidateId: candidateIdSchema.nullable(),
  }),
  candidateIncluded: z.strictObject({ ...OF_A_CANDIDATE, mergeRequestId: mergeRequestIdSchema }),
  candidateReadyToLand: z.strictObject({
    ...OF_A_CANDIDATE,
    runId: runIdSchema,
    mergeCommit: commitSchema,
    recordsCommit: commitSchema.nullable(),
  }),
  candidateAbandoned: z.strictObject({
    ...OF_A_CANDIDATE,
    abandonedBecause: becauseFreeTextSchema,
  }),
  candidateLandingTried: z.strictObject({
    ...OF_A_CANDIDATE,
    landingOutcome: landingOutcomeSchema,
    errorMessage: errorFreeTextSchema.nullable(),
    targetNowAtCommit: commitSchema,
  }),
} as const;
