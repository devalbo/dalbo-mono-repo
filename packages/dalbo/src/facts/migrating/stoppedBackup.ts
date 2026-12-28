import {
  type DalboFacts,
  labelSchema,
  type OldRow,
  type Rewrite,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import type { KeepingIn, Migration } from "dalbo-store-interface";
import { type Backup, type BackupOf, backupsOf } from "#src/facts/layout/backup.ts";
import { sqliteRowsIn } from "./readOld.ts";
import { type Rewriter, rewriteOld } from "./rewrite.ts";

/**
 * A `facts migrate` that stopped between its migrations and its rewrite, finished (slice-062, Design 6): a migration drops a table, so the old
 * rows may be in its backup alone.
 */

const MIGRATED = labelSchema.parse("migrated");

/** The row a `migrated` label is about; null for any other row. */
const migratedOf = ({
  type,
  fields: { label, aboutId },
}: Pick<OldRow, "type" | "fields">): unknown =>
  type === "rowLabelled" && label === MIGRATED ? aboutId : null;

/** Whether every row the file has came from the backup: held in it, made by the rewrite, or a `migrated` label of one it made, whoever signed it. */
const isFrom = (file: readonly OldRow[], backup: readonly OldRow[], made: Rewrite): boolean => {
  const madeIds = new Set<unknown>(made.written.map(({ id }) => id));
  const ids = new Set<unknown>([...backup.map(({ id }) => id), ...madeIds]);
  return file.every((row) => ids.has(row.id) || madeIds.has(migratedOf(row)));
};

/** What a stopped run's rewrite has left to write: a row the file has isn't written again, nor labelled again by whoever finishes it. */
export const leftOf = (
  { gone, written }: Rewrite,
  file: readonly OldRow[],
): Pick<Rewrite, "gone" | "written"> => {
  const held = new Set<unknown>(file.map(({ id }) => id));
  return {
    gone: gone.filter((id) => held.has(id)),
    written: written.filter(
      ({ id, fact: { type, ...fields } }) =>
        !held.has(id) && !held.has(migratedOf({ type, fields })),
    ),
  };
};

/** The newest whole backup of SQLite's store whose own file is at `at`: the config copied beside it can't say, a second run's having the old one. */
const newestAt = async (
  folder: StoreFolder,
  of: BackupOf,
  at: Migration,
  sqliteIn: KeepingIn<DalboFacts>,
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
  { of, at, by }: { readonly of: BackupOf; readonly at: Migration; readonly by: Rewriter },
  sqliteIn: KeepingIn<DalboFacts>,
): Promise<Backup | null> => {
  const backup = await newestAt(folder, of, at, sqliteIn);
  if (backup === null) return null;
  const old = await sqliteRowsIn(sqliteIn(storeFolderSchema.parse(backup.path)));
  const file = await sqliteRowsIn(sqliteIn(folder));
  return isFrom(file, old, await rewriteOld(old, by)) ? backup : null;
};
