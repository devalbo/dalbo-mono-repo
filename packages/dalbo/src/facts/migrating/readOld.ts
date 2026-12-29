import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  type Agent,
  factId,
  type FactId,
  type FactSchema,
  type FactStore,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  type OldRow,
  parseStored,
  STORE_FILES,
  type StoredHead,
  type StoredOf,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import {
  evoluAuthorsIn,
  openEvoluReader,
  type EvoluFolder,
  type EvoluSchema,
  EVOLU_TABLES,
  evoluTableOf,
} from "dalbo-store-evolu";
import type { KindsAsWritten } from "dalbo-store-interface";
import type { ListKeeping, ListKeepingIn } from "#src/facts/layout/keeping.ts";
import { V1_FACTS, type V1Facts } from "#src/facts/v1/schemas.ts";
import { V1_EVOLU } from "#src/facts/v1/stores.ts";
import type { OldRows } from "./classify.ts";
import { OLD_ANSWERS, OLD_FACTS, OLD_WRITTEN, rowWhy } from "./rewrite.ts";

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

const V1_KINDS = kindsOf(V1_FACTS);

/** The rows of one of version 1's kinds, each checked by it. */
const checkedAs = <T extends FactType<V1Facts>>(
  rows: readonly OldRow[],
  kind: T,
): readonly StoredOf<V1Facts, T>[] =>
  rows
    .filter(({ type }) => type === kind)
    .map(({ id, author, fields }) => parseStored(V1_FACTS[kind], { ...fields, id, author }));

/** Version 1's SQLite rows in `folder`, read from a copy made where nothing else can change it. */
export const readOldSqlite = async (
  folder: StoreFolder,
  sqliteIn: ListKeepingIn,
): Promise<OldRows> => {
  const made = await mkdtemp(join(tmpdir(), "dalbo-old-"));
  const apart = storeFolderSchema.parse(made);
  try {
    const [file, copy] = [join(folder, STORE_FILES.sqlite), join(apart, STORE_FILES.sqlite)];
    await writeFile(copy, await readFile(file));
    if (existsSync(`${file}-wal`)) await writeFile(`${copy}-wal`, await readFile(`${file}-wal`));
    const rows = await sqliteIn(apart).rowsAsWritten(V1_KINDS);
    return {
      slice: checkedAs(rows, "slice"),
      sliceUpdate: checkedAs(rows, "sliceUpdate"),
      sliceStarted: checkedAs(rows, "sliceStarted"),
    };
  } finally {
    await rm(apart, { recursive: true, force: true });
  }
};

/** Every row of each of version 1's kinds an author's Evolu database lists. */
const listed = async (store: FactStore<V1Facts>): Promise<OldRows> => {
  const slice = await store.list("slice");
  const sliceUpdate = await store.list("sliceUpdate");
  const sliceStarted = await store.list("sliceStarted");
  return { slice, sliceUpdate, sliceStarted };
};

/** Two rows compared by their authors' names, by their characters' codes (Evolu's have one). */
const byAuthor = (a: StoredHead, b: StoredHead) => {
  const [x, y] = [String(a.author), String(b.author)];
  return Number(x > y) - Number(x < y);
};

/** Every row of `lists` once, by its id, the first author's by name where two hold one. */
const once = <R extends StoredHead>(lists: readonly (readonly R[])[]): R[] => {
  const byId = new Map<FactId, R>();
  for (const row of lists.flat().toSorted(byAuthor)) if (!byId.has(row.id)) byId.set(row.id, row);
  return [...byId.values()];
};

/** A version-1 Evolu store's rows: every author's database, read together. */
export const readOldEvolu = async (folder: EvoluFolder): Promise<OldRows> => {
  const each: OldRows[] = [];
  for (const author of await evoluAuthorsIn(folder)) {
    await using store = await openEvoluReader(V1_EVOLU, { folder, author });
    each.push(await listed(store));
  }
  return {
    slice: once(each.map((rows) => rows.slice)),
    sliceUpdate: once(each.map((rows) => rows.sliceUpdate)),
    sliceStarted: once(each.map((rows) => rows.sliceStarted)),
  };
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
 * Every row a SQLite store holds, read from its tables as they are, before its migrations run
 * (slice-012c, R8: in place, behind the backup), for the rewrite; each checked as a row of its
 * kind, one that isn't thrown.
 */
export const sqliteRowsIn = async (sqlite: ListKeeping): Promise<readonly OldRow[]> => {
  const rows = await sqlite.rowsAsWritten(KINDS);
  return rows.map((row) => checkedRow(row));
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
const evoluRowOf = async (type: FactTypeName, stored: StoredHead): Promise<OldRow> => {
  const { id, author, ...rest } = stored;
  const fields: OldRow["fields"] = Object.fromEntries(Object.entries(rest));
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
    await using store = await openEvoluReader(OLD_EVOLU, { folder, author });
    const rows: OldRow[] = [];
    for (const type of Object.keys(OLD_FACTS).filter(
      (name): name is keyof typeof OLD_FACTS => name in OLD_FACTS,
    )) {
      for (const stored of await store.list(type))
        rows.push(await evoluRowOf(factTypeNameSchema.parse(type), stored));
    }
    held.set(
      author,
      rows.map((row) => checkedRow(row)),
    );
  }
  return held;
};
