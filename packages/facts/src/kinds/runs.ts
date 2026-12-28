import { z } from "zod";
import { repoIdSchema } from "#src/stores/storeWhere.ts";
import {
  blobSchema,
  cacheIgnoredSchema,
  commitSchema,
  docLocationSchema,
  durationMsSchema,
  errorFreeTextSchema,
  machineNameSchema,
  rowIdSchema,
  runIdSchema,
  targetsFreeTextSchema,
  timestampSchema,
  worktreeNameSchema,
} from "./brands.ts";
import { stageNameSchema } from "#src/repoLists/listWords.ts";
import { rowKindSchema, runKindSchema, runOutcomeSchema, stageProgressSchema } from "./lists.ts";
import { bothOrNeither, setWhen } from "./rules.ts";

/** Runs: a run of checks, a build or a block of commands, its stages reached, and how it ended (`data/runs.md`). */

export const RUN_KINDS = {
  runStarted: z
    .strictObject({
      repoId: repoIdSchema,
      atTime: timestampSchema,
      runKind: runKindSchema,
      aboutKind: rowKindSchema.nullable(),
      aboutId: rowIdSchema.nullable(),
      atCommit: commitSchema,
      stagesLocation: docLocationSchema.nullable(),
      stagesBlob: blobSchema.nullable(),
      targetsTyped: targetsFreeTextSchema.nullable(),
      cacheIgnored: cacheIgnoredSchema,
      machineName: machineNameSchema,
      worktreeName: worktreeNameSchema,
    })
    .refine((row) => bothOrNeither(row.aboutKind, row.aboutId), {
      error: "a run is about a row by its kind and its id, or about none",
    })
    .refine((row) => bothOrNeither(row.stagesLocation, row.stagesBlob), {
      error: "a run's stages have both their location and their blob, or neither",
    }),
  runStageReached: z.strictObject({
    atTime: timestampSchema,
    runId: runIdSchema,
    stageName: stageNameSchema,
    stageProgress: stageProgressSchema,
  }),
  runEnded: z
    .strictObject({
      atTime: timestampSchema,
      runId: runIdSchema,
      runOutcome: runOutcomeSchema,
      failedAtStage: stageNameSchema.nullable(),
      errorMessage: errorFreeTextSchema.nullable(),
      durationMs: durationMsSchema,
      savedByCacheMs: durationMsSchema.nullable(),
      reportLocation: docLocationSchema.nullable(),
      reportBlob: blobSchema.nullable(),
    })
    .refine((row) => setWhen(row.failedAtStage, row.runOutcome === "failed-at-a-stage"), {
      error: "a run names the stage it failed at when, and only when, it failed at a stage",
    })
    .refine((row) => bothOrNeither(row.reportLocation, row.reportBlob), {
      error: "a run's report has both its location and its blob, or neither",
    }),
};
