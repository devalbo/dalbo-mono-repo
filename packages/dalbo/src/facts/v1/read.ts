import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { evoluAuthorsIn, openEvoluReader } from "../evoluReader.ts";
import type { EvoluFolder } from "../evoluStore.ts";
import type { OldRows } from "../migrating/classify.ts";
import type { FactType, StoredHead } from "../schema.ts";
import {
  DALBO_SQLITE,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
} from "../sqliteStore.ts";
import { tableNameOf } from "../sqliteTables.ts";
import { factTypeNameSchema } from "../schema.ts";
import type { FactStore } from "../store.ts";
import type { V1Facts } from "./schemas.ts";
import { V1_EVOLU, v1SqliteOf } from "./stores.ts";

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
const tablesIn = (file: string): ReadonlySet<string> => {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    const rows = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all();
    return new Set(rows.map((row) => String(row["name"])));
  } finally {
    db.close();
  }
};

/** A version-1 SQLite file's rows, read from a copy made where nothing else can change it. */
export const readOldSqlite = async (file: SqliteFile): Promise<OldRows> => {
  const folder = await mkdtemp(join(tmpdir(), "dalbo-old-"));
  try {
    const copy = sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));
    await writeFile(copy, await readFile(file));
    if (existsSync(`${file}-wal`)) await writeFile(`${copy}-wal`, await readFile(`${file}-wal`));
    const tables = tablesIn(copy);
    const store = openSqliteStore(v1SqliteOf(DALBO_SQLITE.migrations), copy, null);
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
