import type { comesFromSchema, guaranteeSchema } from "dalbo-vitest-preset";
import type { z } from "zod";

/** Where the stores' guarantees come from: each tool's own words, once (slice-062d, "What it rests on"). */

export type From = z.input<typeof comesFromSchema>;
/** A guarantee as it's written in the list. */
export type Row = z.input<typeof guaranteeSchema>;
/** Several, each by its name after `store/`. */
export type Rows = Readonly<Record<Row["inFull"], Row>>;

const sqlite = (says: Row["inFull"], where: Row["inFull"]): From => ({
  is: "tool",
  tool: "SQLite",
  version: "3.54.1",
  says,
  where: `https://sqlite.org/${where}`,
});
const evolu = (says: Row["inFull"], where: Row["inFull"]): From => ({
  is: "tool",
  tool: "@evolu/common",
  version: "8.30.0",
  says,
  where,
});

export const SQLITE = {
  allOrNone: sqlite(
    "either all database changes within a single transaction occur or none of them occur",
    "atomiccommit.html, 1",
  ),
  lasting: sqlite(
    "SQLite implements serializable transactions that are atomic, consistent, isolated, and durable, even if the transaction is interrupted by a program crash, an operating system crash, or a power failure to the computer.",
    "transactional.html",
  ),
  onceOnly: sqlite(
    "If the insert operation would cause the conflict target uniqueness constraint to fail, then the insert is omitted and the corresponding DO NOTHING or DO UPDATE operation is performed instead.",
    "lang_upsert.html, 2",
  ),
  oneMoment: sqlite(
    'that reader continues to see an unchanging "snapshot" of the database file as it existed at the moment in time when the read transaction started',
    "isolation.html, of WAL mode, which our store is in (store-sqlite's src/keeping/connected.ts)",
  ),
  seenOnceCommitted: sqlite(
    "SELECT statements on a different database connection Y will show no changes until the X transaction commits.",
    "isolation.html",
  ),
  oneWriter: sqlite("only one simultaneous write transaction", "lang_transaction.html, 2.1"),
  waits: sqlite(
    'After at least "ms" milliseconds of sleeping, the handler returns 0 which causes sqlite3_step() to return SQLITE_BUSY.',
    "c3ref/busy_timeout.html",
  ),
  copied: sqlite(
    "The VACUUM INTO command is transactional in the sense that the generated output database is a consistent snapshot of the original database.",
    "lang_vacuum.html",
  ),
  copiedAsFiles: sqlite(
    "It is also safe to make a copy of an SQLite database file as long as there are no transactions in progress while the copy is taking place.",
    "howtocorrupt.html, 1.2: how Evolu's files are copied, held still (store-evolu's src/node/evoluCopied.ts)",
  ),
  undoneUnlessCommitted: sqlite(
    "But a transaction will also ROLLBACK if the database is closed",
    "lang_transaction.html, 2",
  ),
  noDatabase: sqlite(
    "the SQLITE_NOTADB error indicates that the file being opened does not appear to be an SQLite database file.",
    "rescode.html#notadb",
  ),
};

export const EVOLU = {
  oneTransaction: evolu(
    "the transaction is committed unless the callback throws",
    "src/Sqlite.ts, SqliteDriver's transaction",
  ),
  undone: evolu(
    "A mutation that throws is rolled back and reported as an {@link UnknownError} to the tab that made it",
    "src/local-first/Shared.ts",
  ),
  readTogether: evolu(
    "The queries share one read transaction",
    "src/local-first/Db.ts, its worker's Query",
  ),
};

const principle = (named: Row["inFull"]): From => ({ is: "principle", named });
/** By each one's name in `docs/guide/software-principles.md`, its number left out. */
export const PRINCIPLES = {
  failLoudly: principle("Fail loudly on the unexpected"),
  localFirst: principle("Local-first and data-sovereign"),
  commandsApart: principle("Layered and composable"),
  portable: principle("Portability over convenience"),
  retiredOnPurpose: principle("Adopt incrementally, retire deliberately"),
  faultsShown: principle("Tolerate faults, and show them"),
  validated: principle("Validate at boundaries, trust the interior"),
};
