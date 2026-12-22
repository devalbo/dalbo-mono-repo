import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { fieldKindsOf } from "../fieldKinds.ts";
import { agentSchema } from "../sliceSchema.ts";
import { FACTS, type FactSchema, factIdSchema, fieldNameSchema } from "../schema.ts";
import { OLD_ANSWERS, OLD_FACTS, OLD_WRITTEN, type OldRow, rowWhy } from "./rewrite.ts";
import { evoluAuthorsIn, openEvoluReader } from "../evoluReader.ts";
import type { EvoluFolder, EvoluSchema } from "../evoluStore.ts";
import { EVOLU_TABLES, evoluTableOf } from "../evolu/evoluTables.ts";
import { factId } from "../factId.ts";
import type { Agent } from "../sliceSchema.ts";
import type { OldRows } from "./classify.ts";
import type { FactType, StoredHead } from "../schema.ts";
import {
  DALBO_SQLITE,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
} from "../sqliteStore.ts";
import { columnNameOf, tableNameOf } from "../sqliteTables.ts";
import { factTypeNameSchema } from "../schema.ts";
import { lockedWhenBusy, openedSqlite, type SqliteConnection } from "../sqliteFile.ts";
import type { LockWait, LockWaitMs } from "../lockWait.ts";
import type { FactStore } from "../store.ts";
import type { V1Facts } from "../v1/schemas.ts";
import { V1_EVOLU, v1SqliteOf } from "../v1/stores.ts";

/**
 * A version-1 store read for its rebuild (slice-003a2a, implementation 5), changing none of its
 * bytes: SQLite from a copy of its file and `-wal`, never brought up; Evolu with every author's
 * database, as `facts export` reads it. A version-1 table a store hasn't got is read as no rows
 * (cl-rv1's review, 1): a store behind version 1's last migration is classified as any other.
 */

/** Every row of each of version 1's kinds a store lists, its tables there or not. */
const listed = async (
  store: FactStore<V1Facts>,
  has: (type: FactType<V1Facts>) => boolean,
): Promise<OldRows> => {
  const read = <T extends FactType<V1Facts>>(type: T) =>
    has(type) ? store.list(type) : Promise.resolve([]);
  return {
    slice: await read("slice"),
    sliceUpdate: await read("sliceUpdate"),
    sliceStarted: await read("sliceStarted"),
  };
};

/** The tables a SQLite file holds, by name. */
const tablesIn = (file: SqliteFile, waitMs: LockWaitMs): ReadonlySet<string> => {
  const db = openedSqlite(file, { waitMs, readOnly: true });
  try {
    const rows = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all();
    return new Set(rows.map((row) => String(row["name"])));
  } finally {
    db.close();
  }
};

/** A version-1 SQLite file's rows, read from a copy made where nothing else can change it. */
export const readOldSqlite = async (file: SqliteFile, lockWait: LockWait): Promise<OldRows> => {
  const folder = await mkdtemp(join(tmpdir(), "dalbo-old-"));
  try {
    const copy = sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));
    await writeFile(copy, await readFile(file));
    if (existsSync(`${file}-wal`)) await writeFile(`${copy}-wal`, await readFile(`${file}-wal`));
    const tables = tablesIn(copy, lockWait.ms());
    const store = openSqliteStore(v1SqliteOf(DALBO_SQLITE.migrations), copy, null, lockWait);
    try {
      return await listed(store, (type) => tables.has(tableNameOf(factTypeNameSchema.parse(type))));
    } finally {
      await store.close();
    }
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
};

/** Two rows compared by their authors' names, by their characters' codes (Evolu's have one). */
const byAuthor = (a: StoredHead, b: StoredHead): number => {
  const [x, y] = [String(a.author), String(b.author)];
  return Number(x > y) - Number(x < y);
};

/** Every row of `lists` once, by its id, the first author's by name where two hold one. */
const once = <R extends StoredHead>(lists: readonly (readonly R[])[]): R[] => {
  const byId = new Map<string, R>();
  for (const row of lists.flat().toSorted(byAuthor)) if (!byId.has(row.id)) byId.set(row.id, row);
  return [...byId.values()];
};

/** A version-1 Evolu store's rows: every author's database, read together. */
export const readOldEvolu = async (folder: EvoluFolder): Promise<OldRows> => {
  const each: OldRows[] = [];
  for (const author of await evoluAuthorsIn(folder)) {
    const store = await openEvoluReader(V1_EVOLU, { folder, author });
    try {
      each.push(await listed(store, () => true));
    } finally {
      await store.close();
    }
  }
  return {
    slice: once(each.map((rows) => rows.slice)),
    sliceUpdate: once(each.map((rows) => rows.sliceUpdate)),
    sliceStarted: once(each.map((rows) => rows.sliceStarted)),
  };
};

/**
 * Every row a SQLite store holds, read from its tables as they are, before its migrations run
 * (slice-012c, R8: in place, behind the backup): so the kinds an older dalbo wrote, `slikAnswers`
 * and `slikWritten` with `replacesSlikId`, read as they were, for the rewrite. Each table read as
 * its kind's, a column by its field's name, a boolean as one; a table of no kind, drizzle's own, left.
 */

/** Each kind's schema, an older dalbo's for the two this one changed. */
const SCHEMAS: ReadonlyMap<string, FactSchema> = new Map<string, FactSchema>([
  ...Object.entries<FactSchema>(FACTS),
  ["slikWritten", OLD_WRITTEN],
  ["slikAnswers", OLD_ANSWERS],
]);

/** Each table's kind and its columns' fields, by the table's name. */
const TABLES = new Map(
  [...SCHEMAS].map(([type, schema]) => {
    const fields = [...fieldKindsOf(schema)].map(
      ([name, field]) =>
        [String(columnNameOf(fieldNameSchema.parse(name))), { name, field }] as const,
    );
    return [String(tableNameOf(factTypeNameSchema.parse(type))), { type, fields: new Map(fields) }];
  }),
);

const headSchema = z.looseObject({ id: factIdSchema, author: agentSchema.nullable() });

/** A row's columns as its kind's fields: a boolean read from SQLite's 0 or 1. */
const fieldsOf = (
  columns: Readonly<Record<string, unknown>>,
  fields: ReadonlyMap<string, { readonly name: string; readonly field: { readonly type: string } }>,
): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(columns).flatMap(([column, value]) => {
      const found = fields.get(column);
      if (found === undefined) return [];
      return [[found.name, found.field.type === "boolean" && value !== null ? value === 1 : value]];
    }),
  );

/** `row`, checked as a row of its kind; one that isn't, thrown, naming it. */
const checkedRow = (row: OldRow): OldRow => {
  const why = rowWhy(row);
  if (why !== null) throw new Error(`${row.type} ${row.id} can't be migrated: ${why}`);
  return row;
};

/** Every row of each of the kinds' tables, each checked as a row of its kind. */
const rowsOf = (db: SqliteConnection): readonly OldRow[] => {
  const names = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all();
  return names.flatMap(({ name }) => {
    const table = TABLES.get(String(name));
    if (table === undefined) return [];
    return db
      .prepare(`SELECT * FROM "${String(name)}"`)
      .all()
      .map((columns) => {
        const { id, author } = headSchema.parse(columns);
        return checkedRow({
          type: table.type,
          id,
          author,
          fields: fieldsOf(columns, table.fields),
        });
      });
  });
};

/** Every row the store at `file` holds, each checked as a row of its kind; a row that isn't, thrown. */
export const sqliteRowsIn = (file: SqliteFile, lockWait: LockWait): readonly OldRow[] => {
  const waitMs = lockWait.ms();
  const db = openedSqlite(file, { waitMs, readOnly: true });
  try {
    return lockedWhenBusy(file, waitMs, () => rowsOf(db));
  } finally {
    db.close();
  }
};

/**
 * An older dalbo's kinds beside this one's, for Evolu, which never drops a table or a column: its
 * databases read with both, `slikAnswers` and `replacesSlikId` as an older dalbo kept them, and
 * written with both, so the schema a database is first opened with in a process holds every table
 * the bring-up's open after needs (slice-012c, R8).
 */
export const OLD_EVOLU: EvoluSchema<typeof OLD_FACTS> = {
  facts: OLD_FACTS,
  tables: {
    ...EVOLU_TABLES,
    slikWritten: evoluTableOf(OLD_WRITTEN),
    slikAnswers: evoluTableOf(OLD_ANSWERS),
  },
};

/**
 * A row Evolu gives as an older dalbo's kinds, as its writer had it. A `slikWritten` whose
 * `replacesSlikId` is null is this dalbo's, the column only left in Evolu's table, when its id is
 * the one this dalbo makes of it without that field: so read without it, and left as it is.
 */
const evoluRowOf = async (type: string, stored: object & StoredHead): Promise<OldRow> => {
  const { id, author, ...rest } = stored;
  const fields: Readonly<Record<string, unknown>> = Object.fromEntries(Object.entries(rest));
  if (type !== "slikWritten" || fields["replacesSlikId"] !== null)
    return { type, id, author, fields };
  const { replacesSlikId: _column, ...current } = fields;
  const ours = (await factId({ type, ...current }, author)) === id;
  return { type, id, author, fields: ours ? current : fields };
};

/**
 * Every row in each author's Evolu database in `folder`, by author, read with an older dalbo's
 * kinds beside this one's (slice-012c, R8); each checked as a row of its kind, one that isn't thrown.
 */
export const evoluRowsIn = async (
  folder: EvoluFolder,
): Promise<ReadonlyMap<Agent, readonly OldRow[]>> => {
  const held = new Map<Agent, readonly OldRow[]>();
  for (const author of await evoluAuthorsIn(folder)) {
    const store = await openEvoluReader(OLD_EVOLU, { folder, author });
    try {
      const rows: OldRow[] = [];
      for (const type of Object.keys(OLD_FACTS).filter(
        (name): name is keyof typeof OLD_FACTS => name in OLD_FACTS,
      )) {
        for (const stored of await store.list(type)) rows.push(await evoluRowOf(type, stored));
      }
      held.set(
        author,
        rows.map((row) => checkedRow(row)),
      );
    } finally {
      await store.close();
    }
  }
  return held;
};
