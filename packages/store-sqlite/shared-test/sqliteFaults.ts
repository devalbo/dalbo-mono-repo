import { DatabaseSync } from "node:sqlite";
import { type DalboFacts, type FactType, factTypeNameSchema } from "dalbo-facts";
import type { SqliteFile } from "#src/sqliteStore.ts";
import { type SqlName, tableNameOf } from "#src/tables/sqliteTables.ts";

/**
 * Real faults in a SQLite database, made beside the store that has it open (slice-003a1's plan,
 * implementation, chosen 7): a trigger SQLite itself fires, never a switch in the binary. Each is
 * made through a connection of its own, closed after, and lasts as long as the file.
 */

/** How a refused insert ends: its statement alone (`ABORT`), or the whole transaction (`ROLLBACK`). */
export type Refusal = "ABORT" | "ROLLBACK";

const tableOf = (type: FactType<DalboFacts>): SqlName =>
  tableNameOf(factTypeNameSchema.parse(type));

/** `make` done on a connection of its own. */
const madeIn = (file: SqliteFile, make: (raw: Pick<DatabaseSync, "exec">) => void): void => {
  using raw = new DatabaseSync(file);
  make(raw);
};

/**
 * Every insert of a fact of `type` refused from now on, as SQLite's `RAISE` refuses it; gives what
 * takes the refusal away again. The file's tables are made first, by a store opened on it.
 */
export const refusingIn = (
  file: SqliteFile,
  type: FactType<DalboFacts>,
  how: Refusal = "ABORT",
): (() => void) => {
  const table = tableOf(type);
  madeIn(file, (raw) => {
    raw.exec(
      `CREATE TRIGGER refuse_${table} BEFORE INSERT ON ${table} BEGIN SELECT RAISE(${how}, 'refused by the test'); END;`,
    );
  });
  return () => {
    madeIn(file, (raw) => {
      raw.exec(`DROP TRIGGER refuse_${table};`);
    });
  };
};

/**
 * Every COMMIT of a transaction that inserts a fact of `type` failing from now on: each such insert
 * also inserts a row whose deferred reference finds nothing, which SQLite checks at COMMIT, as the
 * store's connection keeps foreign keys on. Gives what takes the failure away again.
 */
export const failingCommitsIn = (file: SqliteFile, type: FactType<DalboFacts>): (() => void) => {
  const table = tableOf(type);
  madeIn(file, (raw) => {
    raw.exec("CREATE TABLE IF NOT EXISTS test_trap_target (id TEXT PRIMARY KEY)");
    raw.exec(
      "CREATE TABLE IF NOT EXISTS test_trap (ref TEXT REFERENCES test_trap_target (id) DEFERRABLE INITIALLY DEFERRED)",
    );
    raw.exec(
      `CREATE TRIGGER trap_${table} AFTER INSERT ON ${table} BEGIN INSERT INTO test_trap VALUES ('nothing'); END;`,
    );
  });
  return () => {
    madeIn(file, (raw) => {
      raw.exec(`DROP TRIGGER trap_${table};`);
    });
  };
};
