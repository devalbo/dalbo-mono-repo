import {
  CommitFailed,
  type FactSchemas,
  LOOKS_EVERY_MS,
  type LockTiming,
  type LockWaitMs,
  lockWaitMsSchema,
  msSince,
  NEVER,
  noted,
  notHad,
  watching,
} from "dalbo-facts";
import { drizzle } from "drizzle-orm/node-sqlite";
import { migrate } from "drizzle-orm/node-sqlite/migrator";
import { folderOf, lockedWhenBusy, type SqliteConnection } from "./sqliteFile.ts";
import { isBusy } from "./reason.ts";
import type { SqliteFile, SqliteSchema } from "./sqliteStore.ts";

/** `read` within one read transaction, or the write's it's in. */
export const inOneTransaction = <R>(client: SqliteConnection, read: () => R): R => {
  if (client.isTransaction) return read();
  client.exec("BEGIN");
  try {
    return read();
  } finally {
    client.exec("ROLLBACK");
  }
};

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

/** What `body` gives: the transaction begun is undone where it throws, and that's thrown on. */
const bodyRun = async <R>(client: SqliteConnection, body: () => Promise<R>): Promise<R> => {
  try {
    const result = await body();
    return result;
  } catch (error) {
    undone(client, UNDO.transaction);
    throw error;
  }
};

/** `body`, then the COMMIT, in the transaction begun: undone, and thrown on, if either fails. */
const committed = async <R>(client: SqliteConnection, body: () => Promise<R>): Promise<R> => {
  const result = await bodyRun(client, body);
  try {
    client.exec("COMMIT");
  } catch (thrown) {
    undone(client, UNDO.transaction);
    throw new CommitFailed(thrown);
  }
  return result;
};

/** Which file, and what its lock is waited for by. */
export interface Waited {
  readonly file: SqliteFile;
  readonly waitMs: LockWaitMs;
  readonly timing: LockTiming;
}

/** One try that waits for nothing, so that who has it is looked at from the start; then the whole wait in turns of 200 ms, the last what's left. */
const turnsOf = (waitMs: LockWaitMs): readonly LockWaitMs[] => [
  NEVER,
  ...Array.from({ length: Math.ceil(waitMs / LOOKS_EVERY_MS) }, (_, n) =>
    lockWaitMsSchema.parse(Math.min(LOOKS_EVERY_MS, waitMs - n * LOOKS_EVERY_MS)),
  ),
];

/** How long the connection waits for another's lock, from here on. */
const waitsFor = (client: SqliteConnection, waitMs: LockWaitMs): void => {
  client.exec(`PRAGMA busy_timeout = ${String(waitMs)}`);
};

/** A transaction begun within one turn: false where the lock is another's still. The wait is the connection's, so the whole one is put back. */
const begunWithin = (
  client: SqliteConnection,
  turn: LockWaitMs,
  { waitMs }: Pick<Waited, "waitMs">,
): boolean => {
  waitsFor(client, turn);
  try {
    client.exec("BEGIN IMMEDIATE");
    return true;
  } catch (error) {
    if (isBusy(error)) return false;
    throw error;
  } finally {
    waitsFor(client, waitMs);
  }
};

/**
 * `BEGIN IMMEDIATE`, begun again each turn till it's had or the wait's out, then `StoreLocked`, with who was seen to have it. Its
 * wait is told either way. Gives what tells the hold, called once the lock is let go.
 */
export const begunInTurns = async (
  client: SqliteConnection,
  { file, waitMs, timing }: Waited,
): Promise<() => void> => {
  const { clock, times } = timing;
  const folder = folderOf(file);
  const watch = watching(timing, { folder, lock: "sqlite" });
  const from = clock.now();
  for (const turn of turnsOf(waitMs)) {
    if (begunWithin(client, turn, { waitMs })) {
      times.waited(watch.seen(msSince(clock, from)));
      const had = clock.now();
      return () => {
        times.held("sqlite", msSince(clock, had));
      };
    }
    await watch.look();
  }
  const wait = watch.seen(msSince(clock, from));
  times.waited(wait);
  times.refused("sqlite");
  return notHad(folder, waitMs, wait);
};

/**
 * The SQLite store's transactions on its connection. A failure can end the transaction itself (a
 * trigger's RAISE(ROLLBACK), a full disk), so it's undone only while it's still open; a failed
 * COMMIT is undone and thrown as `CommitFailed`. `BEGIN IMMEDIATE` is where a writer waits for
 * another's: held past `waitMs`, it's `StoreLocked`, and nothing was written (slice-033). Its wait
 * is told there, and its hold once the transaction has ended, either way (slice-033a). `hold` is asked just
 * after it, under the lock a migration needs, so no row is written under another dalbo's list (slice-062).
 */
export const transactionsOn = (
  client: SqliteConnection,
  { file, waitMs, timing }: Waited,
  hold: () => void,
): Transactions => ({
  transacted: async (body) => {
    const letGo = await begunInTurns(client, { file, waitMs, timing });
    try {
      return await committed(client, () => {
        hold();
        // one in memory is nobody else's: no note of it is left
        return file === ":memory:"
          ? body()
          : noted(timing, { folder: folderOf(file), lock: "sqlite" }, body);
      });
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

/**
 * The schema's migrations run on the file, one held off refused as any lock's is, and any failure said in SQLite's words. **One that fails is
 * run once more:** Drizzle reads which are done before it has the lock, so of two at once the second may find the tables there already
 * (slice-062d). It undid all it had done, and now reads that nothing's left to do; one that's wrong in itself fails again.
 */
export const migrated = <S extends FactSchemas<S>>(
  client: SqliteConnection,
  { migrations }: SqliteSchema<S>,
  { file, waitMs, timing }: Waited,
): void => {
  const run = () => {
    migrate(drizzle({ client }), { migrationsFolder: migrations });
  };
  lockedWhenBusy(file, waitMs, timing, () => {
    try {
      run();
    } catch (error) {
      if (isBusy(error)) throw error;
      run();
    }
  });
};
