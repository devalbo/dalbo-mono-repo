import { counted, type Inferred } from "dalbo-brands";
import { type FactSchemas, type LockTiming, type LockWait, StoreLocked } from "dalbo-facts";
import { z } from "zod";
import {
  lockedWhenBusy,
  openedSqlite,
  type SqliteConnection,
  writeLocked,
} from "#src/sqliteFile.ts";
import type { SqliteFile, SqliteSchema } from "#src/sqliteStore.ts";
import { migrated } from "#src/transactions.ts";
import { connectedTo } from "./connected.ts";

/** A SQLite store made at this dalbo's version, or brought up to it. */

/** Version 1's tables, which the sixth migration drops (slice-003a2a). */
const VERSION_ONE_TABLES = ["slice", "slice_update", "slice_started"];

/** Whether a schema keeps version 1's tables, as version 1's own do (`v1/`): this dalbo's drops them. */
const keepsVersionOne = <S extends FactSchemas<S>>(schema: SqliteSchema<S>): boolean =>
  Object.keys(schema.tables).includes("slice");

const rowCountSchema = counted("version 1's rows", z.int().nonnegative());
type RowCount = Inferred<typeof rowCountSchema>;

/** A store whose version-1 rows a migration would drop: rebuilt, never brought up in place. */
export class VersionOneRowsHeld extends Error {
  constructor(rows: RowCount) {
    super(
      `this store holds ${String(rows)} rows of version 1, which this dalbo's migration would drop: it's rebuilt, by facts migrate, never brought up in place`,
    );
    this.name = "VersionOneRowsHeld";
  }
}

/**
 * The guard on the file itself (slice-003a2a, Design 5): no schema that drops version 1's tables is
 * migrated onto a file whose version-1 tables hold a row, so no path can drop them. Once they're
 * dropped, or never made, it passes.
 */
const refuseVersionOneRows = (client: SqliteConnection): void => {
  const tables = new Set(
    client
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
      .all()
      .map((row) => String(row.name)),
  );
  const rows = VERSION_ONE_TABLES.filter((table) => tables.has(table)).reduce(
    (sum, table) =>
      sum + Number(client.prepare(`SELECT count(*) AS rows FROM \`${table}\``).get()?.rows),
    0,
  );
  if (rows > 0) throw new VersionOneRowsHeld(rows);
};

/**
 * Makes `file` a store at this dalbo's version: its tables made, or brought up, by the schema's
 * migrations (slice-003a2c, choice 3). Run only by `dalbo init`, and by `facts migrate` to come.
 * Drizzle takes the lock inside its own transaction, where it can't be timed: so the lock is taken
 * and let go just before, for the wait, and the migration is the hold (slice-033a).
 */
export const makeSqliteStore = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  file: SqliteFile,
  lockWait: LockWait,
  timing: LockTiming,
): void => {
  const waitMs = lockWait.ms();
  const waited = { file, waitMs, timing };
  using client = connectedTo(waited, () => openedSqlite(file, { waitMs, readOnly: false }));
  lockedWhenBusy(file, waitMs, timing, () => {
    if (!keepsVersionOne(schema)) refuseVersionOneRows(client);
  });
  const letGo = writeLocked(file, waitMs, timing, () => {
    client.exec("BEGIN IMMEDIATE; ROLLBACK");
  });
  try {
    migrated(client, schema, waited);
  } catch (thrown) {
    // refused after all, by one that got in between: never held, so no hold is told
    if (!(thrown instanceof StoreLocked)) letGo();
    throw thrown;
  }
  letGo();
};
