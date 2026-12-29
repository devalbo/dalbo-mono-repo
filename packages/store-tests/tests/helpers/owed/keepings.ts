import { type DalboFacts, type HeldStore, JSONL_FS, realClock, TEN_SECONDS } from "dalbo-facts";
import type { Agent, FactStore, FilePath } from "dalbo-facts";
import { NO_RELAY, NODE_TIMING } from "dalbo-facts/shared-test";
import { DALBO_EVOLU, evoluKeeping } from "dalbo-store-evolu";
import type { StoreKeeping } from "dalbo-store-interface";
import { DALBO_SQLITE, sqliteKeeping } from "dalbo-store-sqlite";
import { nodeProcesses } from "dalbo/shared-test";
import { factsWaiting, jsonRootIn, storeFolderIn } from "#tests/helpers/realStores.ts";

/** Each store on disk looked after as `StoreKeeping` asks, with nothing said here of what it's kept in (slice-062d). */

type Keeping = StoreKeeping<DalboFacts, FactStore<DalboFacts>, Agent>;

const evoluIn = evoluKeeping(DALBO_EVOLU, {
  relay: NO_RELAY,
  clock: realClock,
  running: nodeProcesses.running,
  lockWait: TEN_SECONDS,
});
const sqliteIn = sqliteKeeping(DALBO_SQLITE, { lockWait: TEN_SECONDS, timing: NODE_TIMING });

/** `asks` of the store in `top`: the JSON one's under its folder's lock, as dalbo asks it. */
export const keptIn = <T>(
  top: FilePath,
  store: HeldStore,
  asks: (keeping: Keeping) => Promise<T>,
): Promise<T> => {
  const folder = storeFolderIn(top);
  if (store !== JSONL_FS) return asks(store === "sqlite" ? sqliteIn(folder) : evoluIn(folder));
  const facts = factsWaiting(TEN_SECONDS);
  return facts.holdingLock(folder, (hold) => asks(facts.jsonIn(folder, jsonRootIn(top), hold)));
};
