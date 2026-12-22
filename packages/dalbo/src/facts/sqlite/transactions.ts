import { CommitFailed } from "../commitFailed.ts";
import type { LockWaitMs } from "../lockWait.ts";
import { lockedWhenBusy, type SqliteConnection } from "../sqliteFile.ts";
import type { SqliteFile } from "../sqliteStore.ts";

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

/**
 * The SQLite store's transactions on its connection. A failure can end the transaction itself (a
 * trigger's RAISE(ROLLBACK), a full disk), so it's undone only while it's still open; a failed
 * COMMIT is undone and thrown as `CommitFailed`. `BEGIN IMMEDIATE` is where a writer waits for
 * another's: held past `waitMs`, it's `StoreLocked`, and nothing was written (slice-033).
 */
export const transactionsOn = (
  client: SqliteConnection,
  file: SqliteFile,
  waitMs: LockWaitMs,
): Transactions => {
  const undo = (statements: Undo): void => {
    if (client.isTransaction) {
      client.exec(statements);
    }
  };
  return {
    transacted: async (body) => {
      lockedWhenBusy(file, waitMs, () => {
        client.exec("BEGIN IMMEDIATE");
      });
      let result: Awaited<ReturnType<typeof body>>;
      try {
        result = await body();
      } catch (error) {
        undo(UNDO.transaction);
        throw error;
      }
      try {
        client.exec("COMMIT");
      } catch (thrown) {
        undo(UNDO.transaction);
        throw new CommitFailed(thrown);
      }
      return result;
    },
    savepointed: async (body) => {
      client.exec(`SAVEPOINT ${SAVEPOINT}`);
      try {
        const result = await body();
        client.exec(`RELEASE ${SAVEPOINT}`);
        return result;
      } catch (error) {
        undo(UNDO.savepoint);
        throw error;
      }
    },
  };
};
