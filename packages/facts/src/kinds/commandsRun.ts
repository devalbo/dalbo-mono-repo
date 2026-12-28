import { z } from "zod";
import { repoIdSchema } from "#src/stores/storeWhere.ts";
import {
  agentNameSchema,
  becauseFreeTextSchema,
  blobSchema,
  commandFreeTextSchema,
  commandNameSchema,
  dalboVersionSchema,
  docLocationSchema,
  durationMsSchema,
  machineNameSchema,
  measureValueSchema,
  modelNameSchema,
  refusalCodeSchema,
  rowIdSchema,
  runIdSchema,
  slikIdSchema,
  slikNameSchema,
  timestampSchema,
  tokenCountSchema,
} from "./brands.ts";
import { measureNameSchema } from "#src/repoLists/listWords.ts";
import {
  commandOutcomeSchema,
  handledBySchema,
  measureSourceSchema,
  measureUnitSchema,
  rowKindSchema,
  turnKindSchema,
} from "./lists.ts";
import { allOrNone, bothOrNeither } from "./rules.ts";

/** Commands run, work spent, and what was measured (`data/commands-run.md`). */

const IN_A_REPO = { repoId: repoIdSchema, atTime: timestampSchema };

export const COMMANDS_RUN_KINDS = {
  commandRan: z
    .strictObject({
      ...IN_A_REPO,
      commandName: commandNameSchema.nullable(),
      commandTyped: commandFreeTextSchema,
      resolvedToCommand: commandFreeTextSchema.nullable(),
      catalogBlob: blobSchema.nullable(),
      inRunId: runIdSchema.nullable(),
      askedByAgent: agentNameSchema.nullable(),
      handledBy: handledBySchema,
      commandOutcome: commandOutcomeSchema,
      refusalCode: refusalCodeSchema.nullable(),
      durationMs: durationMsSchema,
      startedAt: timestampSchema,
      promptedBySlikId: slikIdSchema.nullable(),
      invokedBecause: becauseFreeTextSchema.nullable(),
      dalboVersion: dalboVersionSchema,
      modelName: modelNameSchema.nullable(),
      machineName: machineNameSchema,
      tokensIn: tokenCountSchema.nullable(),
      tokensCacheWritten: tokenCountSchema.nullable(),
      tokensCacheRead: tokenCountSchema.nullable(),
      tokensOut: tokenCountSchema.nullable(),
      outputLocation: docLocationSchema.nullable(),
      outputBlob: blobSchema.nullable(),
    })
    .refine(
      (row) =>
        allOrNone([row.tokensIn, row.tokensCacheWritten, row.tokensCacheRead, row.tokensOut]),
      { error: "a command's four token counts are all set, or none" },
    )
    .refine((row) => bothOrNeither(row.outputLocation, row.outputBlob), {
      error: "a command's output has both its location and its blob, or neither",
    }),
  workSpent: z.strictObject({
    ...IN_A_REPO,
    answeringSlikId: slikIdSchema.nullable(),
    answeringSlikNamed: slikNameSchema.nullable(),
    turnKind: turnKindSchema,
    startedAt: timestampSchema,
    durationMs: durationMsSchema,
    modelName: modelNameSchema,
    tokensIn: tokenCountSchema,
    tokensCacheWritten: tokenCountSchema,
    tokensCacheRead: tokenCountSchema,
    tokensOut: tokenCountSchema,
  }),
  measured: z
    .strictObject({
      ...IN_A_REPO,
      aboutKind: rowKindSchema.nullable(),
      aboutId: rowIdSchema.nullable(),
      measureName: measureNameSchema,
      measuredValue: measureValueSchema,
      measureUnit: measureUnitSchema,
      measuredBy: measureSourceSchema,
      fromSlikId: slikIdSchema.nullable(),
      fromSlikNamed: slikNameSchema.nullable(),
    })
    .refine((row) => bothOrNeither(row.aboutKind, row.aboutId), {
      error: "a measure is about a row by its kind and its id, or about none",
    }),
};
