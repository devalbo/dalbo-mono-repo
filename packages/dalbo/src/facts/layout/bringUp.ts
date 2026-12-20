import { join } from "node:path";
import { evoluAuthorsIn, openEvoluReader } from "../evoluReader.ts";
import {
  DALBO_EVOLU,
  type EvoluFolder,
  evoluFolderSchema,
  type EvoluSchema,
} from "../evoluStore.ts";
import { sqliteRowsIn } from "../migrating/readOld.ts";
import { type Rewriter, rewriteOld } from "../migrating/rewrite.ts";
import type { FactId, FactSchemas, FactType } from "../schema.ts";
import type { Agent } from "../sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
  type SqliteSchema,
} from "../sqliteStore.ts";
import { STORE_FILES, type StoreFolder } from "../storeWhere.ts";
import { EvoluBringUpFailed } from "./bringUpFailed.ts";

/**
 * SQLite brought up to `schema` (slice-003a2c, Design 2, its 4): its migrations run, all or none, as
 * drizzle does. Taking the schema, a test brings a store up to one with an invented fact (Design 3).
 */
export const bringUpSqlite = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  file: SqliteFile,
): void => {
  makeSqliteStore(schema, file);
};

/**
 * Each author's Evolu database brought up (Design 2, its 5; cl-rv1's F3): opened as a reader is,
 * one fact type listed, then closed. The open is lazy: the first query is what makes Evolu bring
 * the database's tables up to the schema, every one a new fact needs. Evolu keeps the schema a
 * database was first opened with in a process, so this runs in a dalbo of its own, as the command
 * does. No relay, and none made for an author who has none. The authors, in the order their
 * secrets are found. `open` is the reader's, unless a test gives one.
 */
export const bringUpEvolu = async <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  folder: EvoluFolder,
  open: typeof openEvoluReader = openEvoluReader,
): Promise<readonly Agent[]> => {
  const authors = await evoluAuthorsIn(folder);
  const types = Object.keys(schema.facts).filter(
    (name): name is FactType<S> => name in schema.facts,
  );
  for (const author of authors) {
    try {
      const reader = await open(schema, { folder, author });
      try {
        for (const type of types.slice(0, 1)) await reader.list(type);
      } finally {
        await reader.close();
      }
    } catch (error) {
      throw new EvoluBringUpFailed(author, error);
    }
  }
  return authors;
};

/** A store brought up: the authors whose Evolu databases were opened, and each old id's new one. */
export interface BroughtUp {
  readonly authors: readonly Agent[];
  readonly ids: ReadonlyMap<FactId, FactId>;
}

/**
 * SQLite brought up, its older dalbo's rows rewritten (slice-012c, R8: in place, behind the
 * backup the caller made): every row read before the migrations run, then each old one deleted and
 * the rewritten kept, in one transaction.
 */
const sqliteRewritten = async (file: SqliteFile, by: Rewriter): Promise<BroughtUp> => {
  const rewrite = await rewriteOld(sqliteRowsIn(file), by);
  bringUpSqlite(DALBO_SQLITE, file);
  if (rewrite.gone.length > 0) {
    const store = openSqliteStore(DALBO_SQLITE, file, null);
    try {
      await store.rewrite(rewrite.gone, rewrite.written);
    } finally {
      await store.close();
    }
  }
  return { authors: [], ids: rewrite.ids };
};

/**
 * The store of `store`'s type in `folder` brought up to this dalbo's version (Design 2, its 4 and
 * 5), its older dalbo's rows rewritten (slice-012c, R8): the authors whose Evolu databases were
 * opened, none for SQLite; each old id's new one. SQLite's failure is a rejection, as Evolu's is.
 */
export const bringUpIn = async (
  folder: StoreFolder,
  store: "sqlite" | "evolu",
  by: Rewriter,
): Promise<BroughtUp> =>
  store === "evolu"
    ? {
        authors: await bringUpEvolu(
          DALBO_EVOLU,
          evoluFolderSchema.parse(join(folder, STORE_FILES.evolu)),
        ),
        ids: new Map(),
      }
    : sqliteRewritten(sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite)), by);
