import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  factId,
  type FactSchema,
  type FactType,
  factTypeNameSchema,
  type OldRow,
  parseStored,
  STORE_FILES,
  type StoredOf,
  type StoreFolder,
  storeFolderSchema,
  versionOneIdOf,
} from "dalbo-facts";
import type { KindsAsWritten, RowAsWritten } from "dalbo-store-interface";
import type { ListKeepingIn, ReadsRows, RewritesRows } from "#src/facts/layout/keeping.ts";
import { V1_FACTS, type V1Facts } from "#src/facts/v1/schemas.ts";
import type { OldRows } from "./classify.ts";
import { OLD_FACTS, rowWhy } from "./rewrite.ts";

/**
 * A version-1 store read for its rebuild (slice-003a2a, implementation 5), changing none of its
 * bytes: SQLite from a copy of its file and `-wal`, never brought up; Evolu with every author's
 * database, as `facts export` reads it. A version-1 table a store hasn't got is read as no rows
 * (cl-rv1's review, 1): a store behind version 1's last migration is classified as any other.
 */

/** Kinds of fact by their names, as a store's tables are read by them. */
const kindsOf = (facts: object): KindsAsWritten =>
  new Map(
    Object.entries<FactSchema>({ ...facts }).map(([type, schema]) => [
      factTypeNameSchema.parse(type),
      schema,
    ]),
  );

/** What a version-1 store's rows were written by: its facts, and its ids, made without the author. */
export const VERSION_ONE = { facts: V1_FACTS, idOf: versionOneIdOf };
const V1_KINDS = kindsOf(V1_FACTS);

/** The rows of one of version 1's kinds, each checked by it. */
const checkedAs = <T extends FactType<V1Facts>>(
  rows: readonly OldRow[],
  kind: T,
): readonly StoredOf<V1Facts, T>[] =>
  rows
    .filter(({ type }) => type === kind)
    .map(({ id, author, fields }) => parseStored(V1_FACTS[kind], { ...fields, id, author }));

/** Version 1's rows, each checked by its kind. */
const versionOnes = (rows: readonly OldRow[]): OldRows => ({
  slice: checkedAs(rows, "slice"),
  sliceUpdate: checkedAs(rows, "sliceUpdate"),
  sliceStarted: checkedAs(rows, "sliceStarted"),
});

/** Version 1's SQLite rows in `folder`, read from a copy made where nothing else can change it. */
export const readOldSqlite = async (
  folder: StoreFolder,
  sqliteIn: ListKeepingIn,
): Promise<OldRows> => {
  const made = await mkdtemp(join(tmpdir(), "dalbo-old-"));
  const apart = storeFolderSchema.parse(made);
  try {
    const [file, copy] = [join(folder, STORE_FILES.sqlite), join(apart, STORE_FILES.sqlite)];
    const contents = await readFile(file);
    await writeFile(copy, contents);
    if (existsSync(`${file}-wal`)) await writeFile(`${copy}-wal`, await readFile(`${file}-wal`));
    const rows = await sqliteIn(apart).rowsAsWritten(V1_KINDS);
    return versionOnes(rows);
  } finally {
    await rm(apart, { recursive: true, force: true });
  }
};

/** A version-1 Evolu store's rows, every author's database read together. */
export const readOldEvolu = async (evolu: ReadsRows): Promise<OldRows> => {
  const rows = await evolu.rowsAsWritten(V1_KINDS);
  return versionOnes(rows);
};

/** This dalbo's kinds, an older dalbo's for the two it changed: `slikAnswers`, and `slikWritten` with `replacesSlikId`. */
const KINDS = kindsOf(OLD_FACTS);

/** `row`, checked as a row of its kind; one that isn't, thrown, naming it. */
const checkedRow = (row: OldRow): OldRow => {
  const why = rowWhy(row);
  if (why !== null) throw new Error(`${row.type} ${row.id} can't be migrated: ${why}`);
  return row;
};

/**
 * A row as its writer had it. A `slikWritten` whose `replacesSlikId` is null is this dalbo's, the column only left there, when its id is the one this dalbo makes of it without that field: so read without it, and left as it is.
 */
const asItsWriterHad = async (row: RowAsWritten): Promise<RowAsWritten> => {
  const { type, id, author, fields } = row;
  if (type !== "slikWritten" || fields["replacesSlikId"] !== null) return row;
  const { replacesSlikId: _column, ...current } = fields;
  const ours = await factId({ type, ...current }, author);
  return ours === id ? { ...row, fields: current } : row;
};

/**
 * Every row a store holds, read from its tables as they are, before it's brought up (slice-012c, R8: in place, behind the backup), for the rewrite; each
 * checked as a row of its kind, one that isn't thrown. Without its place, which a database has none of, as what's kept of a rewrite is the row alone.
 */
export const checkedRowsIn = async (store: ReadsRows): Promise<readonly OldRow[]> => {
  const rows = await store.rowsAsWritten(KINDS);
  return rows.map(({ at: _nowhere, ...row }) => checkedRow(row));
};

/** A store whose tables never lose a column, as Evolu's, its rows read as their writers had them. */
export const withColumnsLeft = (store: RewritesRows): RewritesRows => ({
  ...store,
  rowsAsWritten: async (kinds) => {
    const rows = await store.rowsAsWritten(kinds);
    return Promise.all(rows.map((row) => asItsWriterHad(row)));
  },
});
