import {
  type FactId,
  factIdSchema,
  labelSchema,
  type OldRow,
  type Rewrite,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import type { Migration } from "dalbo-store-interface";
import { type Backup, type BackupOf, backupsOf } from "#src/facts/layout/backup.ts";
import type { ListKeepingIn } from "#src/facts/layout/keeping.ts";
import { checkedRowsIn } from "./readOld.ts";
import type { KeptRewrite } from "./rewriteKept.ts";
import { type KindAndFields, type Rewriter, rewriteOld } from "./rewrite.ts";

/**
 * A `facts migrate` that stopped between its migrations and its rewrite, finished (slice-062, Design 6): a migration drops a table, so the old
 * rows may be in its backup alone.
 */

const MIGRATED = labelSchema.parse("migrated");

/** A run that stopped: whose backups they are, the version its config still says, and who finishes it. */
export interface Stopped {
  readonly of: BackupOf;
  readonly at: Migration;
  readonly by: Rewriter;
}

/** Whose run it is, with what a run that stopped kept of its rewrite; null where none did (slice-062b, Design 6). */
export interface WhoseRun extends Omit<Stopped, "at"> {
  readonly kept: KeptRewrite | null;
}

/** What a rewrite has to do in a file. */
type ToDo = Omit<Rewrite, "ids">;

/** The row that `row` labels `migrated`; null where it's no such label. */
export const migratedBy = ({ type, fields: { label, aboutId } }: KindAndFields): FactId | null => {
  const about = factIdSchema.safeParse(aboutId);
  return type === "rowLabelled" && label === MIGRATED && about.success ? about.data : null;
};

/** Whether a row is a `migrated` label of one of `ids`. */
const isLabelOf = (ids: ReadonlySet<FactId>, row: KindAndFields): boolean => {
  const about = migratedBy(row);
  return about !== null && ids.has(about);
};

/** Whether every row the file has came from the backup: held in it, made by the rewrite, or a `migrated` label of one it made, whoever signed it. */
const isFrom = (file: readonly OldRow[], backup: readonly OldRow[], made: Rewrite): boolean => {
  const madeIds = new Set(made.written.map(({ id }) => id));
  const ids = new Set(backup.map(({ id }) => id));
  return file.every((row) => ids.has(row.id) || madeIds.has(row.id) || isLabelOf(madeIds, row));
};

/** What goes of the rows `held`: never one that's written again under the id it had, or it would be deleted and not written. */
export const goneOf = ({ gone, written }: ToDo, held: ReadonlySet<FactId>): ToDo["gone"] => {
  const stays = new Set(written.map(({ id }) => id));
  return gone.filter((id) => held.has(id) && !stays.has(id));
};

/** What a stopped run's rewrite has left to write: a row the file has isn't written again, nor labelled again by whoever finishes it. */
export const leftOf = (rewrite: ToDo, file: readonly OldRow[]): ToDo => {
  const held = new Set(file.map(({ id }) => id));
  return {
    gone: goneOf(rewrite, held),
    written: rewrite.written.filter(
      ({ id, fact: { type, ...fields } }) => !held.has(id) && !isLabelOf(held, { type, fields }),
    ),
  };
};

/** The newest whole backup of SQLite's store whose own file is at `at`: the config copied beside it can't say, a second run's having the old one. */
const newestAt = async (
  folder: StoreFolder,
  { of, at }: Stopped,
  sqliteIn: ListKeepingIn,
): Promise<Backup | null> => {
  const { whole } = await backupsOf(folder, of);
  for (const backup of whole.toReversed()) {
    const found = await sqliteIn(storeFolderSchema.parse(backup.path)).listFound();
    const last = found.is === "list" ? found.migrations.at(-1) : undefined;
    if (last?.name === at.name && last.hash === at.hash) return backup;
  }
  return null;
};

/**
 * The backup the stopped run made; null where there's none, or where the newest isn't that run's: the file has a row that isn't from it, and
 * nobody can have written to it since.
 */
export const stoppedBackupIn = async (
  folder: StoreFolder,
  stopped: Stopped,
  sqliteIn: ListKeepingIn,
): Promise<Backup | null> => {
  const backup = await newestAt(folder, stopped, sqliteIn);
  if (backup === null) return null;
  const old = await checkedRowsIn(sqliteIn(storeFolderSchema.parse(backup.path)));
  const file = await checkedRowsIn(sqliteIn(folder));
  const made = await rewriteOld(old, stopped.by);
  return isFrom(file, old, made) ? backup : null;
};
