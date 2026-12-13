import { join } from "node:path";
import { evoluAuthorsIn, openEvoluReader } from "../evoluReader.ts";
import {
  DALBO_EVOLU,
  type EvoluFolder,
  evoluFolderSchema,
  type EvoluSchema,
} from "../evoluStore.ts";
import type { FactSchemas, FactType } from "../schema.ts";
import type { Agent } from "../sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
  type SqliteSchema,
} from "../sqliteStore.ts";
import { STORE_FILES, type StoreFolder } from "../storeWhere.ts";
import { whyOf } from "../storeWriteError.ts";

/** An author's Evolu database that couldn't be brought up: whose, and why. */
export class EvoluBringUpFailed extends Error {
  readonly author: Agent;

  constructor(author: Agent, cause: unknown) {
    super(whyOf(cause), { cause });
    this.author = author;
  }
}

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

/**
 * The store of `store`'s type in `folder` brought up to this dalbo's version (Design 2, its 4 and
 * 5): the authors whose Evolu databases were opened, none for SQLite. SQLite's failure is a
 * rejection, as Evolu's is.
 */
export const bringUpIn = (
  folder: StoreFolder,
  store: "sqlite" | "evolu",
): Promise<readonly Agent[]> =>
  store === "evolu"
    ? bringUpEvolu(DALBO_EVOLU, evoluFolderSchema.parse(join(folder, STORE_FILES.evolu)))
    : Promise.resolve().then(() => {
        bringUpSqlite(DALBO_SQLITE, sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite)));
        return [];
      });
