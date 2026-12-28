import { keptIn } from "#tests/helpers/sqlite/kept.ts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import {
  agentSchema,
  type DalboFacts,
  type FactStore,
  type FilePath,
  STORE_FILES,
  storeFolderSchema,
  type StoreType,
  TEN_SECONDS,
} from "dalbo-facts";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluReader } from "dalbo-store-evolu";
import {
  DALBO_SQLITE,
  openSqliteStore,
  sqliteFileSchema,
  knownMigrations,
} from "dalbo-store-sqlite";
import { lookAt } from "../../../src/facts/layout/look.ts";
import { judge } from "../../../src/facts/layout/version.ts";

/**
 * A scenario's stores read behind dalbo's back, and never written: SQLite is only listed, and each Evolu
 * database is opened by `openEvoluReader`, with no relay and no sync, which refuses a write.
 */

const KNOWN = knownMigrations(DALBO_SQLITE.migrations);

/** The stores the folder's config names, by type, and whether each is current: opening one that isn't would change it. */
export const configuredIn = async (
  store: FilePath,
): Promise<{ readonly types: readonly StoreType[]; readonly current: boolean }> => {
  const seen = await lookAt(storeFolderSchema.parse(store), keptIn);
  if (seen.config.is !== "read") return { types: [], current: false };
  const entries = seen.config.config.stores.filter(({ type }) => type !== "parity");
  const ids = entries.map(({ id }) => id);
  return {
    types: entries.map(({ type }) => type),
    current: judge(seen, KNOWN, null, ids).is === "current",
  };
};

type Read<R> = (store: FactStore<DalboFacts>) => Promise<R>;

const closedAfter = async <R>(store: FactStore<DalboFacts>, read: Read<R>): Promise<R> => {
  try {
    return await read(store);
  } finally {
    await store[Symbol.asyncDispose]();
  }
};

/** What `read` gives of SQLite; null where it isn't there, since opening it would make it. */
export const ofSqlite = <R>(store: FilePath, read: Read<R>): Promise<R | null> => {
  const file = join(store, STORE_FILES.sqlite);
  if (!existsSync(file)) return Promise.resolve(null);
  const at = sqliteFileSchema.parse(file);
  return closedAfter(openSqliteStore(DALBO_SQLITE, at, null, TEN_SECONDS, NODE_TIMING), read);
};

/** What `read` gives of each author's Evolu database, for every author whose secret is in the store. */
export const ofEvolu = async <R>(store: FilePath, read: Read<R>): Promise<readonly R[]> => {
  const folder = join(store, STORE_FILES.evolu);
  const authors = join(folder, "authors");
  const given: R[] = [];
  for (const file of existsSync(authors) ? await readdir(authors) : []) {
    const reader = await openEvoluReader(DALBO_EVOLU, {
      folder: evoluFolderSchema.parse(folder),
      author: agentSchema.parse(file.replace(/\.secret$/u, "")),
    });
    given.push(await closedAfter(reader, read));
  }
  return given;
};
