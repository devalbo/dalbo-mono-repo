import { chmod, stat } from "node:fs/promises";
import { join } from "node:path";
import { STORE_FILES, type StoreFolder } from "dalbo-facts";
import type { SqliteWaiting } from "#src/given.ts";
import { holdingSqlite, lockedWhenBusy, openedSqlite } from "#src/sqliteFile.ts";
import type { SqliteFile } from "#src/sqliteStore.ts";

/**
 * SQLite's file copied into `to` through SQLite, `VACUUM INTO` on a second connection while the first
 * holds `BEGIN IMMEDIATE` for the whole copy, so another process's write is refused until it's whole
 * (cl-rv1's F1); then given the file's permissions, which `VACUUM INTO` doesn't keep.
 */
export const sqliteCopied = async (
  file: SqliteFile,
  to: StoreFolder,
  { lockWait, timing }: SqliteWaiting,
): Promise<void> => {
  const waitMs = lockWait.ms();
  const into = join(to, STORE_FILES.sqlite);
  const copied = () => {
    using copier = openedSqlite(file, { waitMs, readOnly: true });
    lockedWhenBusy({ file, waitMs, timing }, () => {
      copier.exec(`VACUUM INTO '${into.replaceAll("'", "''")}'`);
    });
  };
  holdingSqlite(file, waitMs, copied, timing);
  const { mode } = await stat(file);
  await chmod(into, mode);
};
