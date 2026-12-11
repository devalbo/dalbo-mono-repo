import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import type { FilePath } from "../../src/adapters/ports.ts";
import { openEvoluReader } from "../../src/facts/evoluReader.ts";
import { DALBO_EVOLU, evoluFolderSchema } from "../../src/facts/evoluStore.ts";
import { type DalboFacts, FACTS, type FactId, type FactType } from "../../src/facts/schema.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "../../src/facts/sqliteStore.ts";
import type { FactStore } from "../../src/facts/store.ts";
import { STORE_FILES } from "../../src/facts/storeWhere.ts";

/**
 * What a store folder holds, counted for the features' store steps (slice-002a3a, cl-rv1's V27;
 * slice-002a2, cl-rv1's W1 and N3): SQLite, and every author's Evolu database together, as
 * `DevParityStore` compares them. Never written: SQLite is only listed, and each Evolu database is
 * opened by `openEvoluReader`, with no relay and no sync, which refuses a write.
 */

/** How many facts of each type each side holds: `sqlite <type>` and `evolu <type>`. */
export type Counts = Readonly<Record<string, number>>;

const FACT_TYPES = Object.keys(FACTS).filter((name): name is FactType<DalboFacts> => name in FACTS);

/** The ids of each type a store holds; the store closed after. */
const idsIn = async (
  store: FactStore<DalboFacts>,
): Promise<ReadonlyMap<string, ReadonlySet<FactId>>> => {
  const ids = new Map<string, ReadonlySet<FactId>>();
  for (const type of FACT_TYPES) {
    ids.set(type, new Set((await store.list(type)).map((row) => row.id)));
  }
  await store.close();
  return ids;
};

/**
 * Every fact type's count in SQLite and in Evolu. A store that isn't there counts as empty and is
 * left so, since opening one makes it. Evolu is every author whose secret is in the store, each
 * fact once, by its id.
 */
export const storeCounts = async (store: FilePath): Promise<Counts> => {
  const sqlite = join(store, STORE_FILES.sqlite);
  const evolu = join(store, STORE_FILES.evolu);
  const counts: Record<string, number> = {};
  const held = existsSync(sqlite)
    ? await idsIn(openSqliteStore(DALBO_SQLITE, sqliteFileSchema.parse(sqlite), null))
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
