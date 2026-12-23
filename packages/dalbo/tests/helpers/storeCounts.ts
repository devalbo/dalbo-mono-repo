import { NODE_TIMING } from "./locks/timed.ts";
import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import type { FilePath } from "../../src/facts/basics/paths.ts";
import { openEvoluReader } from "../../src/facts/evoluReader.ts";
import { DALBO_EVOLU, evoluFolderSchema } from "../../src/facts/evoluStore.ts";
import { type DalboFacts, FACTS, type FactId, type FactType } from "../../src/facts/schema.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "../../src/facts/sqliteStore.ts";
import type { FactStore } from "../../src/facts/store.ts";
import { STORE_FILES, storeFolderSchema } from "../../src/facts/storeWhere.ts";
import { lookAt } from "../../src/facts/layout/look.ts";
import { knownMigrations } from "../../src/facts/layout/migrations.ts";
import { judge } from "../../src/facts/layout/version.ts";
import { snapshot } from "./folders.ts";
import { TEN_SECONDS } from "../../src/facts/lockWait.ts";

/**
 * What a store folder holds, counted for the features' store steps (slice-002a3a, cl-rv1's V27;
 * slice-002a2, cl-rv1's W1 and N3): SQLite, and every author's Evolu database together, as
 * `DevParityStore` compares them. Never written: SQLite is only listed, and each Evolu database is
 * opened by `openEvoluReader`, with no relay and no sync, which refuses a write.
 */

/**
 * How many facts of each type each side holds, `sqlite <type>` and `evolu <type>`, on a store that's
 * current; on one that isn't, which opening would change, its files by name, size and content (G1).
 */
export type Counts = Readonly<Record<string, number | string>>;

const KNOWN = knownMigrations(DALBO_SQLITE.migrations);

/** Whether each store the folder's config names is current: only then are its facts counted. */
const isCurrent = async (store: FilePath): Promise<boolean> => {
  const seen = await lookAt(storeFolderSchema.parse(store), TEN_SECONDS, NODE_TIMING);
  if (seen.config.is !== "read") return false;
  const ids = seen.config.config.stores.flatMap((entry) =>
    entry.type === "parity" ? [] : [entry.id],
  );
  return judge(seen, KNOWN, null, ids).is === "current";
};

/** The folder's files, the lock left out, by name, size and content: what a refused command keeps. */
const filesIn = (store: FilePath): Counts =>
  existsSync(store)
    ? Object.fromEntries(
        Object.entries(snapshot(store))
          .filter(([name]) => name !== STORE_FILES.lock)
          .map(([name, seen]) => {
            const [size, , hash] = seen.split(" ");
            return [`file ${name}`, `${size ?? ""} ${hash ?? ""}`];
          }),
      )
    : {};

/**
 * Every kind but `commandRan`: a refused command's own row isn't a stray write, and is held by its own
 * checks (slice-013a, Design 15).
 */
const FACT_TYPES = Object.keys(FACTS).filter(
  (name): name is FactType<DalboFacts> => name in FACTS && name !== "commandRan",
);

/** The ids of each type a store holds; the store closed after. */
const idsIn = async (
  store: FactStore<DalboFacts>,
): Promise<ReadonlyMap<string, ReadonlySet<FactId>>> => {
  const ids = new Map<string, ReadonlySet<FactId>>();
  for (const type of FACT_TYPES) {
    ids.set(type, new Set((await store.list(type)).map((row) => row.id)));
  }
  await store[Symbol.asyncDispose]();
  return ids;
};

/**
 * Every fact type's count in SQLite and in Evolu. A store that isn't there counts as empty and is
 * left so, since opening one makes it. Evolu is every author whose secret is in the store, each
 * fact once, by its id.
 */
export const storeCounts = async (store: FilePath): Promise<Counts> =>
  (await isCurrent(store)) ? factCounts(store) : filesIn(store);

const factCounts = async (store: FilePath): Promise<Counts> => {
  const sqlite = join(store, STORE_FILES.sqlite);
  const evolu = join(store, STORE_FILES.evolu);
  const counts: Record<string, number> = {};
  const held = existsSync(sqlite)
    ? await idsIn(
        openSqliteStore(
          DALBO_SQLITE,
          sqliteFileSchema.parse(sqlite),
          null,
          TEN_SECONDS,
          NODE_TIMING,
        ),
      )
    : new Map<string, ReadonlySet<FactId>>();
  const authors = existsSync(join(evolu, "authors"))
    ? (await readdir(join(evolu, "authors"))).map((file) => file.replace(/\.secret$/u, ""))
    : [];
  const evoluIds = new Map<string, Set<FactId>>(FACT_TYPES.map((type) => [type, new Set()]));
  for (const author of authors) {
    const theirs = await idsIn(
      await openEvoluReader(DALBO_EVOLU, {
        folder: evoluFolderSchema.parse(evolu),
        author: agentSchema.parse(author),
      }),
    );
    for (const [type, ids] of theirs) {
      for (const id of ids) {
        evoluIds.get(type)?.add(id);
      }
    }
  }
  for (const type of FACT_TYPES) {
    counts[`sqlite ${type}`] = held.get(type)?.size ?? 0;
    counts[`evolu ${type}`] = evoluIds.get(type)?.size ?? 0;
  }
  return counts;
};
