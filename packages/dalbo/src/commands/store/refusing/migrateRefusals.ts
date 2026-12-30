import { isForEveryCommand, type LineUnreadableError, thrownApart } from "dalbo-store-interface";
import type { ShownWords } from "dalbo-brands";
import { commandLine, lineBreak, type Message, message, value } from "@optique/core/message";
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

/** Anything that's thrown. */
export type Thrown = Parameters<typeof whyOf>[0];

/** A step of the migration, as a refusal names it: its own words, or a store's. */
export type MigrateStep =
  | "backing up"
  | "the backup a stopped run left"
  | "the config"
  | "the JSON store's logs"
  | ShownWords;

/** The step that failed, by its name, and `advice`. A lock held past its wait, or a file that can't be written, is no failure of the step: thrown on, for `runRecorded` to say (slice-033, C7). */
const stepRefused = (step: MigrateStep, error: Thrown, advice: Message): CommandResult<never> => {
  const { body: own, closes } = thrownApart(error);
  if (isForEveryCommand(own)) throw error;
  const refusal = {
    success: false,
    error: {
      code: "MIGRATE_FAILED",
      message: message`${step}: ${whyOf(own)}${lineBreak()}${advice}`,
    },
  } as const;
  return closedAfter(refusal, closes);
};

const NOTHING_CHANGED = message`nothing was changed: run it again`;
const asItWas = (backup: BackupPath): Message =>
  message`nothing was lost: run it again; as it was before: ${value(backup)}`;

/**
 * A step of the migration failed, named, with the backup that holds the store as it was: the next run names the backup this one leaves (slice-033, C7).
 */
export const migrateFailed = (
  step: MigrateStep,
  error: Thrown,
  backup: BackupPath | null,
): CommandResult<never> =>
  stepRefused(step, error, backup === null ? NOTHING_CHANGED : asItWas(backup));

/** How far a run over every store had got: whether what it's bringing them to is kept, and the backups it has made. */
export interface RunReached {
  readonly hasBegun: boolean;
  readonly backups: readonly BackupPath[];
}

/** A step of a run over every store failed: once it has begun, running it again goes on from there (slice-062h, Design 3). */
export const runFailed = (
  step: MigrateStep,
  error: Thrown,
  { hasBegun, backups }: RunReached,
): CommandResult<never> => {
  const [first, ...more] = backups;
  if (!hasBegun) return stepRefused(step, error, NOTHING_CHANGED);
  if (first === undefined)
    return stepRefused(
      step,
      error,
      message`nothing was lost: run it again, and it goes on from there`,
    );
  const others = more.flatMap((path) => message` and ${value(path)}`);
  return stepRefused(step, error, message`${asItWas(first)}${others}`);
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
