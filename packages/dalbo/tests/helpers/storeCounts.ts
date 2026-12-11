import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import type { FilePath } from "../../src/adapters/ports.ts";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "../../src/facts/evoluStore.ts";
import type { RelayAddress } from "../../src/facts/relay.ts";
import { type DalboFacts, FACTS, type FactType } from "../../src/facts/schema.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "../../src/facts/sqliteStore.ts";
import type { FactStore } from "../../src/facts/store.ts";
import { STORE_FILES } from "../../src/facts/storeWhere.ts";

/**
 * What a store folder holds, counted for the features' "nothing was written" (slice-002a3a, cl-rv1's
 * V27), read through dalbo's own stores and never written.
 */

/** How many facts of each type a store holds. */
export type Counts = Readonly<Record<string, number>>;

const FACT_TYPES = Object.keys(FACTS).filter((name): name is FactType<DalboFacts> => name in FACTS);

const countsIn = async (store: FactStore<DalboFacts>): Promise<Counts> => {
  const counts: Record<string, number> = {};
  for (const type of FACT_TYPES) {
    counts[type] = (await store.list(type)).length;
  }
  await store.close();
  return counts;
};

/**
 * Every fact type's count in SQLite and in Evolu. A store that isn't there counts as empty and is
 * left so, since opening one makes it. Evolu is read as each author whose secret is in the store,
 * through `relay`, as dalbo reads it; every author's database holds the machine's group, so a
 * type's count is the most any of them holds.
 */
export const storeCounts = async (store: FilePath, relay: RelayAddress): Promise<Counts> => {
  const sqlite = join(store, STORE_FILES.sqlite);
  const evolu = join(store, STORE_FILES.evolu);
  const counts: Record<string, number> = {};
  for (const type of FACT_TYPES) {
    counts[`sqlite ${type}`] = 0;
    counts[`evolu ${type}`] = 0;
  }
  if (existsSync(sqlite)) {
    const held = await countsIn(
      openSqliteStore(DALBO_SQLITE, sqliteFileSchema.parse(sqlite), null),
    );
    for (const [type, n] of Object.entries(held)) {
      counts[`sqlite ${type}`] = n;
    }
  }
  const authors = existsSync(join(evolu, "authors"))
    ? (await readdir(join(evolu, "authors"))).map((file) => file.replace(/\.secret$/u, ""))
    : [];
  for (const author of authors) {
    const held = await countsIn(
      await openEvoluStore(DALBO_EVOLU, {
        folder: evoluFolderSchema.parse(evolu),
        author: agentSchema.parse(author),
        relay,
      }),
    );
    for (const [type, n] of Object.entries(held)) {
      counts[`evolu ${type}`] = Math.max(counts[`evolu ${type}`] ?? 0, n);
    }
  }
  return counts;
};
