import type { StoreUnreadable } from "dalbo-store-json";
import { isForEveryCommand } from "dalbo-store-interface";
import { type ShownWords, shownWords } from "dalbo-brands";
import { commandLine, lineBreak, message, value } from "@optique/core/message";
import type { Context } from "#src/adapters/ports.ts";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import type { MigrationName } from "dalbo-store-interface";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import type { GivenHash, RebuiltStore, ReviewHash, Steps } from "#src/facts/migrating/steps.ts";
import { bodyError, closeErrorOf } from "#src/facts/parity/bodyError.ts";
import { closedAfter } from "#src/commands/store/refusals.ts";
import { type FactId, type FilePath, whyOf, type StoreFolder } from "dalbo-facts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import type { Differing } from "#src/commands/store/rebuildZips.ts";
import { suggested } from "#src/catalog/said.ts";

/**
 * What `facts migrate`'s two runs refuse (slice-003a2a, implementation 5, chosen 5's table): each
 * exit 2 with nothing changed, its second line what to do.
 */

/** The second run's command for `store`, as a person runs it. */
export const reviewedCommand = (
  store: RebuiltStore,
  hash: ReviewHash,
  asMe: ShownWords,
): ShownWords =>
  shownWords(`DALBO_STORE=${store} ${suggested("facts migrate", [["reviewed", hash]], asMe)}`);

/** The first run's command. */
const reviewCommand = (asMe: ShownWords) => commandLine(suggested("facts migrate", [], asMe));

/** Between a store's two moves: every command refused until its second run is run again (M4). */
export const partway = (
  folder: StoreFolder,
  { store }: NonNullable<Steps["moving"]>,
  steps: Steps,
  asMe: ShownWords,
): CommandResult<never> =>
  failed(
    "STORE_PARTWAY",
    message`the migration of ${store} in ${value(folder)} stopped partway; nothing is lost${lineBreak()}finish it: ${commandLine(reviewedCommand(store, steps.hash, asMe))}`,
  );

/** Refused `STORE_PARTWAY` when the folder is between a store's moves; else nothing. */
export const partwayIn = async (
  ctx: Context,
  folder: StoreFolder,
  asMe: ShownWords,
): Promise<CommandResult<null>> => {
  const steps = await ctx.facts.rebuilding(folder).steps();
  return steps?.moving === null || steps === null
    ? succeeded(null)
    : partway(folder, steps.moving, steps, asMe);
};

/** A first run with a store rebuilt: the other is built from the same review, or never agrees (G3). */
export const halfDone = (
  steps: Steps,
  [done]: Steps["rebuilt"],
  asMe: ShownWords,
): CommandResult<never> => {
  const others = steps.stores.filter((store) => store !== done?.store);
  return failed(
    "MIGRATE_HALF_DONE",
    message`${String(done?.store)} is rebuilt already, from the review made at ${steps.madeAt}${lineBreak()}finish with the other: ${commandLine(others.map((store) => reviewedCommand(store, steps.hash, asMe)).join(", then "))}`,
  );
};

/** A pair whose stores hold different rows: built from either, the other's would be lost. */
export const storesDiffer = (
  [first, second]: readonly RebuiltStore[],
  { onlyFirst, onlySecond }: Differing,
  at: MigrationName | undefined,
  asMe: ShownWords,
): CommandResult<never> =>
  failed(
    "MIGRATE_STORES_DIFFER",
    message`${String(first)} and ${String(second)} don't hold the same rows: ${String(onlyFirst)} only in ${String(first)}, ${String(onlySecond)} only in ${String(second)}${lineBreak()}bring them level with the dalbo that wrote them, at ${String(at)}: ${commandLine(suggested("facts copy", [], asMe))}`,
  );

/** A row the classifier can't make, and why. */
interface RowRefused {
  readonly id: FactId;
  readonly why: ShownWords;
}

/** A row the classifier can't make: nothing is made, so no store's `keep` refuses one partway. */
export const rowInvalid = ({ id, why }: RowRefused): CommandResult<never> =>
  failed(
    "MIGRATE_ROW_INVALID",
    message`${id} can't be migrated: ${why}${lineBreak()}nothing was changed: the store can't be rebuilt while it holds the row`,
  );

/** A JSON store's row this dalbo doesn't read: the claim isn't moved (slice-012c, Design 7, A). */
export const jsonRowInvalid = ({ log, line, why }: StoreUnreadable): CommandResult<never> =>
  failed(
    "MIGRATE_ROW_INVALID",
    message`${log}, line ${String(line)}, can't be migrated: ${why}${lineBreak()}nothing was changed: the JSON store can't be brought up while it holds the row`,
  );

/** `--reviewed` with no first run. */
export const notStarted = (folder: StoreFolder, asMe: ShownWords): CommandResult<never> =>
  failed(
    "MIGRATE_NOT_STARTED",
    message`there's nothing reviewed to build from in ${value(folder)}${lineBreak()}make the review first: ${reviewCommand(asMe)}`,
  );

/** A hash that isn't `new.zip`'s: only what was read is built. */
export const notReviewed = (
  given: GivenHash,
  folder: StoreFolder,
  steps: Steps,
  review: FilePath,
): CommandResult<never> =>
  failed(
    "MIGRATE_NOT_REVIEWED",
    message`${given} isn't the review in ${value(folder)}, made at ${steps.madeAt}${lineBreak()}read ${value(review)}, which names its own hash, then run the command at its end`,
  );

/** The store isn't `old.zip`'s any more: what's built would lose what was written since. */
export const storeChanged = (
  store: RebuiltStore,
  { onlyFirst, onlySecond }: Differing,
  steps: Steps,
  asMe: ShownWords,
): CommandResult<never> => {
  const [other] = steps.rebuilt;
  return failed(
    "MIGRATE_STORE_CHANGED",
    message`${store} was written to since the review made at ${steps.madeAt}: ${String(onlyFirst + onlySecond)} rows${lineBreak()}${other === undefined ? message`make the review again: ${reviewCommand(asMe)}` : message`${other.store} is rebuilt already: put its backup back, ${value(other.aside)}, then make the review again`}`,
  );
};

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
  const own = bodyError(error);
  if (isForEveryCommand(own)) throw error;
  const refusal = {
    success: false,
    error: {
      code: "MIGRATE_FAILED",
      message: message`${step}: ${whyOf(own)}${lineBreak()}${backup === null ? "nothing was changed: run it again" : message`nothing was lost: run it again; as it was before: ${value(backup)}`}`,
    },
  } as const;
  return closedAfter(refusal, closeErrorOf(error));
};

/**
 * A pair, or the parity entry, refused: a run a store, each named (devalbo: "one store at a time");
 * with the hash given, each store's second run. Every single store of the config is named, in its
 * order, the JSON store's too (slice-030, Design 1: item 174), not only those a rebuild runs on.
 */
export const oneAtATime = (
  config: StoreConfig,
  asMe: ShownWords,
  hash: GivenHash | null,
): CommandResult<never> => {
  const reviewed = hash === null ? [] : [["reviewed", hash] as const];
  const runs = config.stores
    .filter((entry) => entry.type !== "parity")
    .map((entry) => `DALBO_STORE=${entry.id} ${suggested("facts migrate", reviewed, asMe)}`);
  return failed(
    "STORE_REQUIRED",
    message`facts migrate brings one store up a run, and this folder's config has more than one store${lineBreak()}run it for each: ${commandLine(runs.join(", then "))}`,
  );
};
