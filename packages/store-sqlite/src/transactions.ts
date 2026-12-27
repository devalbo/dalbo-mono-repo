import { CommitFailed, type FactSchemas, type LockWaitMs, type LockTiming } from "dalbo-facts";
import { drizzle } from "drizzle-orm/node-sqlite";
import { migrate } from "drizzle-orm/node-sqlite/migrator";
import { lockedWhenBusy, type SqliteConnection, writeLocked } from "./sqliteFile.ts";
import type { SqliteFile, SqliteSchema } from "./sqliteStore.ts";

/** The savepoint each write under `exclusive` makes, so it's all or none within the lock. */
const SAVEPOINT = "dalbo_write";

/** What undoes a transaction, and what undoes a savepoint, leaving its transaction open. */
const UNDO = {
  transaction: "ROLLBACK",
  savepoint: `ROLLBACK TO ${SAVEPOINT}; RELEASE ${SAVEPOINT}`,
} as const;
type Undo = (typeof UNDO)[keyof typeof UNDO];

/** How the SQLite store runs a body all or none: its own transaction, or a savepoint within one. */
export interface Transactions {
  /** `body` in a transaction of its own: committed once it resolves, undone if it throws. */
  readonly transacted: <R>(body: () => Promise<R>) => Promise<R>;
  /** `body` in a savepoint, within `exclusive`'s transaction: released, or undone if it throws. */
  readonly savepointed: <R>(body: () => Promise<R>) => Promise<R>;
}

/** Undone only while it's still open: a failure can end the transaction itself. */
const undone = (client: SqliteConnection, statements: Undo): void => {
  if (client.isTransaction) client.exec(statements);
};

/** `body`, then the COMMIT, in the transaction begun: undone, and thrown on, if either fails. */
const committed = async <R>(client: SqliteConnection, body: () => Promise<R>): Promise<R> => {
  let result: Awaited<R>;
  try {
    result = await body();
  } catch (error) {
    undone(client, UNDO.transaction);
    throw error;
  }
  try {
    client.exec("COMMIT");
  } catch (thrown) {
    undone(client, UNDO.transaction);
    throw new CommitFailed(thrown);
  }
  return result;
};

/**
 * The SQLite store's transactions on its connection. A failure can end the transaction itself (a
 * trigger's RAISE(ROLLBACK), a full disk), so it's undone only while it's still open; a failed
 * COMMIT is undone and thrown as `CommitFailed`. `BEGIN IMMEDIATE` is where a writer waits for
 * another's: held past `waitMs`, it's `StoreLocked`, and nothing was written (slice-033). Its wait
 * is told there, and its hold once the transaction has ended, either way (slice-033a).
 */
export const transactionsOn = (
  client: SqliteConnection,
  file: SqliteFile,
  waitMs: LockWaitMs,
  timing: LockTiming,
): Transactions => ({
  transacted: async (body) => {
    const letGo = writeLocked(file, waitMs, timing, () => {
      client.exec("BEGIN IMMEDIATE");
    });
    try {
      return await committed(client, body);
    } finally {
      letGo();
    }
  },
  savepointed: async (body) => {
    client.exec(`SAVEPOINT ${SAVEPOINT}`);
    try {
      const result = await body();
      client.exec(`RELEASE ${SAVEPOINT}`);
      return result;
    } catch (error) {
      undone(client, UNDO.savepoint);
      throw error;
    }
  },
});

/** Which file, and what its lock is waited for by. */
interface Waited {
  readonly file: SqliteFile;
  readonly waitMs: LockWaitMs;
  readonly timing: LockTiming;
}

/** The schema's migrations run on the file, one held off refused as any lock's is, and any failure said in SQLite's words. */
export const migrated = <S extends FactSchemas<S>>(
  client: SqliteConnection,
  { migrations }: SqliteSchema<S>,
  { file, waitMs, timing }: Waited,
): void => {
  lockedWhenBusy(file, waitMs, timing, () => {
    migrate(drizzle({ client }), { migrationsFolder: migrations });
  });
};
