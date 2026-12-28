import { filePathSchema, namedOnce } from "dalbo-facts";
import type { Migration } from "dalbo-store-interface";
import type { ReadMigrationsTimed } from "#src/given.ts";
import type { SqliteFile } from "#src/sqliteStore.ts";
import { listIn, listOfCopy, urlOf } from "./listIn.ts";
import { isFilled, stamp } from "./stamped.ts";
import { retried } from "./tried.ts";

/** A store's migrations, from its own list, read while changing nothing in its folder (slice-003a2c, Design 1; implementation, choice 1). */

/**
 * One try at the list, by what's beside the file: a `-wal` with something in it and a `-shm`, read
 * as SQLite shares them, changing neither; no `-wal`, or an empty one, read as the whole of it; a
 * `-wal` with something in it and no `-shm`, read from a copy; or null, the files having moved under it.
 */
const tryList = (file: SqliteFile): readonly Migration[] | null => {
  const path = filePathSchema.parse(file);
  const wal = filePathSchema.parse(`${file}-wal`);
  const walled = isFilled(wal);
  if (walled && stamp(filePathSchema.parse(`${file}-shm`)) !== null) {
    return listIn(urlOf(path, "?mode=ro&readonly_shm=1"));
  }
  const before = `${String(stamp(path))}|${String(stamp(wal))}`;
  const list = walled ? listOfCopy(file) : listIn(urlOf(path, "?immutable=1"));
  return before === `${String(stamp(path))}|${String(stamp(wal))}` ? list : null;
};

/** A store's own list of migrations, changing nothing in its folder (choice 1). */
export const readMigrations: ReadMigrationsTimed = (file, lockWait, timing) =>
  namedOnce(timing, () => retried(file, () => tryList(file), { lockWait, timing }));
