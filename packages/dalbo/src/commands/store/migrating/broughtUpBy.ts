import { shownWords } from "dalbo-brands";
import { StoreUnreadableError } from "dalbo-store-interface";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { migrateFailed } from "#src/commands/store/refusing/migrateRefusals.ts";

/** A step of `facts migrate` done, or refused as failed, named (slice-003a2c, Design 2). */

type Step = Parameters<typeof migrateFailed>[0];

/** Whose part of a store it was that couldn't be read or made, where each author has their own; null for everybody's. */
export const whoseOf = ({ store, failed }: StoreUnreadableError): Step | null =>
  failed.is === "folder" || failed.author === null
    ? null
    : shownWords(`${store}, for ${failed.author}`);

/** What `run` gives, or `step` refused as failed, naming the author whose Evolu database it was; `backup` holds the store as it was. */
export const tried = async <T>(
  step: Step,
  backup: BackupPath | null,
  run: () => Promise<T>,
): Promise<CommandResult<T>> => {
  try {
    const done = await run();
    return succeeded(done);
  } catch (error) {
    const whose = error instanceof StoreUnreadableError ? whoseOf(error) : null;
    return migrateFailed(whose ?? step, error, backup);
  }
};
