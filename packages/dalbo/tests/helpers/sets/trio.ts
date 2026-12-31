import type { StoreSeen } from "#src/facts/layout/version.ts";
import { type DalboFacts, FACTS, agentSchema, type FactStore, JSONL_FS } from "dalbo-facts";
import { memoryStore } from "dalbo-facts/shared-test";
import type { JsonStorage } from "dalbo-store-json/shared-test";
import { combining, partsBy, saidAs, sqliteInMemory } from "#shared-test/saidAs.ts";
import { devParityStore } from "dalbo-store-combined";
import { jsonStorage } from "#tests/helpers/jsonStores.ts";
import { configOf, newest } from "#tests/helpers/storeConfigs.ts";

/** All three stores in memory, the JSON store with dalbo's own pages (slice-003a3, Design 5). */

/** A store folder set up as the trio, every store there, for the fake context's `seen`. */
export const TRIO_SEEN: StoreSeen = {
  config: { is: "read", repoId: null, config: configOf("trio", null, newest) },
  sqlite: "there",
  evolu: "there",
  [JSONL_FS]: "there",
};

const AUTHOR = agentSchema.parse("agent-a");
type Rows = Parameters<typeof sqliteInMemory>[0];

export interface Trio {
  readonly parity: FactStore<DalboFacts>;
  readonly sqlite: FactStore<DalboFacts>;
  readonly storage: JsonStorage;
}

export const trioOf = async (): Promise<Trio> => {
  const storage = jsonStorage();
  const [sqliteRows, evoluRows]: readonly [Rows, Rows] = [new Map(), new Map()];
  const sqlite = sqliteInMemory(sqliteRows, AUTHOR);
  const evolu = saidAs(
    "evolu",
    memoryStore({ facts: FACTS, rows: evoluRows }, AUTHOR, { ownRowsOnly: true }),
  );
  const json = await storage.open(AUTHOR);
  return { parity: devParityStore(partsBy({ sqlite, evolu, json }), combining()), sqlite, storage };
};
