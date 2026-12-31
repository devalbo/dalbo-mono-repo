import { snapshot } from "dalbo-facts/shared-test";
import { existsSync } from "node:fs";
import {
  type DalboFacts,
  type FactId,
  FACTS,
  type FactStore,
  type FactType,
  type FilePath,
  STORE_FILES,
} from "dalbo-facts";
import { configuredIn, ofEvolu, ofSqlite } from "#tests/helpers/sets/storesRead.ts";

/**
 * What a store folder holds, counted for the features' store steps (slice-002a3a, cl-rv1's V27;
 * slice-002a2, cl-rv1's W1 and N3): SQLite, and every author's Evolu database together, as
 * `DevParityStore` compares them. Never written (`sets/storesRead.ts`).
 */

/**
 * How many facts of each type each side holds, `sqlite <type>` and `evolu <type>`, on a store that's
 * current; on one that isn't, which opening would change, its files by name, size and content (G1).
 */
export type Counts = Readonly<Record<string, number | string>>;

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

/** The ids of each type a store holds. */
const idsIn = async (
  store: FactStore<DalboFacts>,
): Promise<ReadonlyMap<string, ReadonlySet<FactId>>> => {
  const ids = new Map<string, ReadonlySet<FactId>>();
  for (const type of FACT_TYPES) {
    const rows = await store.list(type);
    ids.set(type, new Set(rows.map((row) => row.id)));
  }
  return ids;
};

/**
 * Every fact type's count in SQLite and in Evolu. A store that isn't there counts as empty and is
 * left so, since opening one makes it. Evolu is every author whose secret is in the store, each
 * fact once, by its id.
 */
export const storeCounts = async (store: FilePath): Promise<Counts> => {
  const configured = await configuredIn(store);
  return configured.current ? factCounts(store) : filesIn(store);
};

const factCounts = async (store: FilePath): Promise<Counts> => {
  const sqlite = await ofSqlite(store, idsIn);
  const evolu = await ofEvolu(store, idsIn);
  return Object.fromEntries(
    FACT_TYPES.flatMap((type) => [
      [`sqlite ${type}`, sqlite?.get(type)?.size ?? 0],
      [`evolu ${type}`, new Set(evolu.flatMap((ids) => [...(ids.get(type) ?? [])])).size],
    ]),
  );
};
