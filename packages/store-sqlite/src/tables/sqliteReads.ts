import {
  type AskedById,
  type FactId,
  factIdSchema,
  type FactSchemas,
  type FactStore,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  type LockTiming,
  namedOnce,
  type LockWait,
  parseStored,
  type Readings,
  type RowsRead,
  rowsReadBy,
  type Since,
  type StoredOf,
} from "dalbo-facts";
import { sql } from "drizzle-orm";
import type { drizzle } from "drizzle-orm/node-sqlite";
import { z } from "zod";
import { lockedWhenBusy, type SqliteConnection } from "#src/sqliteFile.ts";
import type { SqliteFile, SqliteSchema } from "#src/sqliteStore.ts";
import { tableNameOf } from "#src/tables/sqliteTables.ts";
import { inOneTransaction } from "#src/transactions.ts";

/**
 * How the SQLite store reads (sqliteStore.ts). Each is one go, never awaited partway: SQLite's busy has to come while it's looked for, and
 * nothing else of this process's gets in between.
 */
export interface SqliteReads<S extends FactSchemas<S>> {
  readonly list: <T extends FactType<S>>(type: T) => readonly StoredOf<S, T>[];
  readonly rowsOf: <T extends FactType<S>>(
    kind: T,
    ids: ReadonlySet<FactId>,
  ) => readonly StoredOf<S, T>[];
  /** Every row of these kinds, at one moment as every read's are, keeping no writer out (slice-033c, Design 3). */
  readonly together: <T extends FactType<S>>(kinds: readonly T[]) => RowsRead<S, T>;
  /** The rows of a kind whose ids aren't in `known`: the ids alone are asked for, then those rows (slice-033c, Design 4). */
  readonly addedSince: <T extends FactType<S>>(kind: T, known: ReadonlySet<FactId>) => Since<S, T>;
}

const idRowsSchema = z.array(z.object({ id: factIdSchema }));

/** The ids alone of a table's rows. */
const idsIn = (client: SqliteConnection, type: FactTypeName): ReadonlySet<FactId> => {
  const rows = client.prepare(`SELECT id FROM "${tableNameOf(type)}"`).all();
  return new Set(idRowsSchema.parse(rows).map(({ id }) => id));
};

export const readsOf = <S extends FactSchemas<S>>(
  client: SqliteConnection,
  db: ReturnType<typeof drizzle>,
  schema: SqliteSchema<S>,
): SqliteReads<S> => {
  const list: SqliteReads<S>["list"] = (type) =>
    db
      .select()
      .from(schema.tables[type])
      .all()
      .map((row) => parseStored(schema.facts[type], row));
  const rowsOf: SqliteReads<S>["rowsOf"] = (kind, ids) =>
    db
      .select()
      .from(schema.tables[kind])
      // As one word of JSON, since a statement takes only so many of them.
      .where(sql`id IN (SELECT value FROM json_each(${JSON.stringify([...ids])}))`)
      .all()
      .map((row) => parseStored(schema.facts[kind], row));
  return {
    list,
    rowsOf,
    together: (kinds) => rowsReadBy<S, (typeof kinds)[number]>(kinds, list),
    addedSince: (kind, known) => {
      const ids = idsIn(client, factTypeNameSchema.parse(kind));
      if ([...known].some((id) => !ids.has(id))) return { is: "whole", rows: list(kind) };
      return { is: "added", rows: rowsOf(kind, new Set([...ids].filter((id) => !known.has(id)))) };
    },
  };
};

/** What a wait for the file's lock is by, and what holds its list. */
interface Waiting {
  readonly hold: () => void;
  readonly file: SqliteFile;
  readonly waitMs: ReturnType<LockWait["ms"]>;
  readonly timing: LockTiming;
}

/**
 * Its reads, each refused as the lock's when the file stays busy past the wait. Each is in one transaction with the list it's held to, so the
 * list and the rows are of one moment (slice-062, Design 2).
 */
export const readsUnder = <S extends FactSchemas<S>>(
  client: SqliteConnection,
  reads: SqliteReads<S>,
  { file, waitMs, timing, hold }: Waiting,
): Pick<FactStore<S>, "list"> & Omit<Readings<S>, "writeUnderWayEnds"> & AskedById<S> => {
  const named = <R>(read: Parameters<typeof lockedWhenBusy<R>>[3]): Promise<R> => {
    const held = () => {
      hold();
      return read();
    };
    return namedOnce(timing, () =>
      lockedWhenBusy<R>(file, waitMs, timing, () => inOneTransaction(client, held)),
    );
  };
  return {
    list: (type) => named(() => reads.list(type)),
    readTogether: (kinds) => named(() => reads.together(kinds)),
    everyRowOf: (kind, ids) => named(() => reads.rowsOf(kind, ids)),
    addedSince: (kind, known) => named(() => reads.addedSince(kind, known)),
  };
};
