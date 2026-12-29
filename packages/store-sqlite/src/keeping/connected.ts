import { drizzle } from "drizzle-orm/node-sqlite";
import { type FactSchemas, type Moment, msSince } from "dalbo-facts";
import { isBusy } from "#src/reason.ts";
import { lockedWhenBusy, openedSqlite, type SqliteConnection } from "#src/sqliteFile.ts";
import type { SqliteSchema } from "#src/sqliteStore.ts";
import { migrated, type Waited } from "#src/transactions.ts";
import { holdingTo, openedHeld, ownListOf } from "./held.ts";

/** A connection to SQLite's file, as every read, write and making of a store has it. */

/**
 * WAL from here on. Of two that turn a new file to it at one moment, one is told it's busy at once, whatever the wait it was given
 * (slice-062d: 72 of 200 stores made by two). So whoever has the file is waited for by a transaction, which does wait, and then it's asked
 * again, till `waitMs` is over since `from`.
 */
const inWal = (
  client: SqliteConnection,
  waited: Pick<Waited, "waitMs" | "timing">,
  from: Moment,
): void => {
  try {
    client.exec("PRAGMA journal_mode = WAL;");
  } catch (refused) {
    if (!isBusy(refused) || msSince(waited.timing.clock, from) >= waited.waitMs) throw refused;
    client.exec("BEGIN EXCLUSIVE; ROLLBACK;");
    inWal(client, waited, from);
  }
};

/**
 * The connection `opened` gives, to the file: WAL, waiting `waitMs` for the lock, foreign keys on; closed again if it's refused. The pragma
 * writes to an empty file, and to somebody else's, so whose the file is has been asked as it's opened.
 */
export const connectedTo = (waited: Waited, opened: () => SqliteConnection): SqliteConnection =>
  lockedWhenBusy(waited.file, waited.waitMs, waited.timing, () => {
    const client = opened();
    try {
      inWal(client, waited, waited.timing.clock.now());
      client.exec("PRAGMA foreign_keys = ON;");
    } catch (refused) {
      client.close();
      throw refused;
    }
    return client;
  });

const MEMORY = ":memory:";

/** A connection, and what holds its list to this dalbo's: asked by each read and each write. */
interface ConnectedHeld {
  readonly client: SqliteConnection;
  readonly db: ReturnType<typeof drizzle>;
  readonly hold: () => void;
  /** The same, outside either: another's lock waited for. */
  readonly stillItsList: () => Promise<void>;
}

/** The file open with this dalbo's list, or refused; one in memory, made fresh each time, is made so. */
export const connectedHeld = <S extends FactSchemas<S>>(
  waited: Waited,
  schema: SqliteSchema<S>,
): ConnectedHeld => {
  const { file, waitMs } = waited;
  const own = ownListOf(schema);
  const inMemory = file === MEMORY;
  const client = connectedTo(waited, () =>
    inMemory ? openedSqlite(file, { waitMs, readOnly: false }) : openedHeld({ file, waitMs }, own),
  );
  if (inMemory) migrated(client, schema, waited);
  const holding = holdingTo(own);
  const hold = (): void => {
    holding(client);
  };
  const stillItsList = (): Promise<void> =>
    Promise.resolve().then(() => {
      lockedWhenBusy(file, waitMs, waited.timing, hold);
    });
  return { client, db: drizzle({ client }), hold, stillItsList };
};
