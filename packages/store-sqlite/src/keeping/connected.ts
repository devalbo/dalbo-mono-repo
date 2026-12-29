import { drizzle } from "drizzle-orm/node-sqlite";
import type { FactSchemas } from "dalbo-facts";
import { lockedWhenBusy, openedSqlite, type SqliteConnection } from "#src/sqliteFile.ts";
import type { SqliteSchema } from "#src/sqliteStore.ts";
import { migrated, type Waited } from "#src/transactions.ts";
import { holdingTo, openedHeld, ownListOf } from "./held.ts";

/** A connection to SQLite's file, as every read, write and making of a store has it. */

/**
 * The connection `opened` gives, to the file: WAL, waiting `waitMs` for the lock, foreign keys on; closed again if it's refused. The pragma
 * writes to an empty file, and to somebody else's, so whose the file is has been asked as it's opened.
 */
export const connectedTo = (
  { file, waitMs, timing }: Waited,
  opened: () => SqliteConnection,
): SqliteConnection =>
  lockedWhenBusy(file, waitMs, timing, () => {
    const client = opened();
    try {
      client.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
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
