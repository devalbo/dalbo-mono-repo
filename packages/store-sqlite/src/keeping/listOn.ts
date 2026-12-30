import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { type LockWaitMs, whyOf } from "dalbo-facts";
import {
  type ListFound,
  migrationSchema,
  problemIn,
  storeSaidSchema,
  StoreUnwritableError,
} from "dalbo-store-interface";
import { migrationsUrlSchema } from "#src/openableSqlite.ts";
import { isBusy } from "#src/reason.ts";
import { lockedWhenBusy, openedSqlite, type SqliteConnection } from "#src/sqliteFile.ts";
import type { SqliteFile } from "#src/sqliteStore.ts";
import type { SqliteWaiting } from "#src/given.ts";
import { inOneTransaction } from "#src/transactions.ts";

/** SQLite's own list of migrations, asked the ordinary way, with SQLite's locks (slice-062, Design 2). */

/** The list as its table has it, the table and its rows of one moment: `none` where dalbo has no list there. */
const listed = (db: SqliteConnection): ListFound =>
  inOneTransaction(db, () => {
    const table = db
      .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = '__drizzle_migrations'")
      .get();
    if (table === undefined) return { is: "none" };
    const migrations = db
      .prepare("SELECT name, hash FROM __drizzle_migrations ORDER BY id")
      .all()
      .map(({ name, hash }) => migrationSchema.parse({ name, hash }));
    return migrations.length === 0 ? { is: "none" } : { is: "list", migrations };
  });

/** What's found where there's no list to read: no file, or one that can't be. */
type NoFile = Extract<ListFound, { readonly is: "no-file" }>;
type Unread = Extract<ListFound, { readonly is: "unreadable" }>;

/** What `run` gives, or what `unread` makes of a file that can't be read. Another's lock, and a file that can't be written, say nothing of what's in it. */
const orUnread = <R>(run: () => R, unread: (found: Unread) => R): R => {
  try {
    return run();
  } catch (error) {
    if (isBusy(error) || error instanceof StoreUnwritableError) {
      // fails loudly: the lock's wait, or the file's permissions, is what the command is refused with
      throw error;
    }
    const met = error instanceof Error ? error : new Error(String(error));
    return unread({
      is: "unreadable",
      why: storeSaidSchema.parse(whyOf(met) || "no words given"),
      problem: problemIn(met),
    });
  }
};

/** The list on a connection that's open. */
export const listOn = (db: SqliteConnection): ListFound =>
  orUnread(
    () => listed(db),
    (found) => found,
  );

/** A store's file open as it is; or what's found where it won't open. */
type OpenedThere =
  | { readonly client: SqliteConnection }
  | { readonly client: null; readonly found: NoFile | Unread };

/** To read alone, or to write as well; neither makes a file where there's none. */
export type OpenedTo = "ro" | "rw";

/** Which file, and how long to wait for another's lock on it. */
export interface OpenedAt {
  readonly file: SqliteFile;
  readonly waitMs: LockWaitMs;
}

/** The file open as it is. Whether it's there is asked after, so it can't go in between. */
export const openedThere = ({ file, waitMs }: OpenedAt, mode: OpenedTo): OpenedThere => {
  const url = pathToFileURL(file);
  url.search = `?mode=${mode}`;
  const named = migrationsUrlSchema.parse(url);
  return orUnread<OpenedThere>(
    () => ({ client: openedSqlite(named, { waitMs, readOnly: mode === "ro" }) }),
    (found) => ({ client: null, found: existsSync(file) ? found : { is: "no-file" } }),
  );
};

/**
 * Whether there's a `-wal` beside the file, for a look to leave alone. A connection that can write, if it's the last to close, puts what's in it
 * into the file and deletes it: beside a file that's spoilt, or an old one put back, that ends the last writes, or the file. One that only reads
 * doesn't; but it leaves a `-wal` and a `-shm` of its own where there were none, so it's for this alone.
 */
export const walBeside = (file: SqliteFile): boolean => existsSync(`${file}-wal`);

/** The list in `file`, on a connection of its own. */
export const listIn = (file: SqliteFile, { lockWait, timing }: SqliteWaiting): ListFound => {
  const waitMs = lockWait.ms();
  return lockedWhenBusy({ file, waitMs, timing }, () => {
    const opened = openedThere({ file, waitMs }, walBeside(file) ? "ro" : "rw");
    if (opened.client === null) return opened.found;
    using db = opened.client;
    return listOn(db);
  });
};
