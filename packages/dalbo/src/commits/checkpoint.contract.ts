import type { Context } from "#src/adapters/ports.ts";
import { type FilePath, branchNameSchema, type Commit, type MeasureValue } from "dalbo-facts";
import type { CommandError, CommandResult } from "#src/commands/result.ts";
import type { WriteArgs } from "#src/commands/storeAccess.ts";
import type { PagesFound } from "dalbo-store-interface";
import type {
  CheckpointPath,
  Checkpoints,
  CheckpointSubject,
  ValuesOf,
} from "dalbo-version-control";

/**
 * slice-033b's contract as code: types and schemas, so it typechecks and runs nothing. What each does, the refusals and
 * the cases are in `contract.md`. Changed only through the slice's owner.
 */

/** What `StillCurrent` throws: the refusal an open of the store would give now, for the command to give. */
export interface StoreMovedOnOf extends Error {
  readonly refusal: CommandError;
}

/** The branch checkpoints are made on. */
export const RECORDS = branchNameSchema.parse("records");

/** `Context`'s part of it, which it extends. */
export interface ContextCheckpoints {
  readonly checkpoints: ValuesOf<Checkpoints>;
}

export interface CheckpointAsked {
  readonly subject: CheckpointSubject;
  readonly paths: readonly CheckpointPath[];
}

export interface CheckpointMade {
  readonly commit: Commit;
  readonly files: MeasureValue;
  readonly pages: PagesFound;
}

export type RecordsCheckpoint = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: CheckpointAsked,
) => Promise<CommandResult<CheckpointMade>>;
