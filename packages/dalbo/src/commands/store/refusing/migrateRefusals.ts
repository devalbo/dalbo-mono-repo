import { isForEveryCommand, type LineUnreadableError, thrownApart } from "dalbo-store-interface";
import type { ShownWords } from "dalbo-brands";
import { commandLine, lineBreak, message, value } from "@optique/core/message";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import { closedAfter } from "#src/commands/store/refusals.ts";
import { whyOf } from "dalbo-facts";
import { type CommandResult, failed } from "#src/commands/result.ts";
import { suggested } from "#src/catalog/said.ts";

/** What `facts migrate` refuses: each exit 2, its second line what to do. */

/** A JSON store's row this dalbo doesn't read: the claim isn't moved (slice-012c, Design 7, A). */
export const jsonRowInvalid = ({ log, line, why }: LineUnreadableError): CommandResult<never> =>
  failed(
    "MIGRATE_ROW_INVALID",
    message`${log}, line ${String(line)}, can't be migrated: ${why}${lineBreak()}nothing was changed: the JSON store can't be brought up while it holds the row`,
  );

/** A step of the migration, as a refusal names it: its own words, or a store's. */
type MigrateStep =
  | "backing up"
  | "the backup a stopped run left"
  | "the config"
  | "the JSON store's logs"
  | ShownWords;

/**
 * A step of the migration failed, named, with the backup that holds the store as it was. A lock held
 * past its wait, or a file that can't be written, is no failure of the step: thrown on, for `runRecorded` to say; the next run names
 * the backup this one leaves (slice-033, C7).
 */
export const migrateFailed = (
  step: MigrateStep,
  error: unknown,
  backup: BackupPath | null,
): CommandResult<never> => {
  const { body: own, closes } = thrownApart(error);
  if (isForEveryCommand(own)) throw error;
  const refusal = {
    success: false,
    error: {
      code: "MIGRATE_FAILED",
      message: message`${step}: ${whyOf(own)}${lineBreak()}${backup === null ? "nothing was changed: run it again" : message`nothing was lost: run it again; as it was before: ${value(backup)}`}`,
    },
  } as const;
  return closedAfter(refusal, closes);
};

/**
 * A pair, or the parity entry, refused: a run a store, each named (devalbo: "one store at a time"). Every single store of the config is named, in its
 * order, the JSON store's too (slice-030, Design 1: item 174).
 */
export const oneAtATime = (config: StoreConfig, asMe: ShownWords): CommandResult<never> => {
  const runs = config.stores
    .filter((entry) => entry.type !== "parity")
    .map((entry) => `DALBO_STORE=${entry.id} ${suggested("facts migrate", [], asMe)}`);
  return failed(
    "STORE_REQUIRED",
    message`facts migrate brings one store up a run, and this folder's config has more than one store${lineBreak()}run it for each: ${commandLine(runs.join(", then "))}`,
  );
};
