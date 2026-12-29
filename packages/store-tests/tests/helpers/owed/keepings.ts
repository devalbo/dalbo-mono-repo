import { type DalboFacts, type HeldStore, JSONL_FS, realClock, TEN_SECONDS } from "dalbo-facts";
import type { Agent, FactStore, FilePath, StoreFolder } from "dalbo-facts";
import { NO_RELAY, NODE_TIMING } from "dalbo-facts/shared-test";
import { DALBO_EVOLU, evoluKeeping } from "dalbo-store-evolu";
import type {
  CopiesItself,
  KeepsItsList,
  StoreKeeping,
  WriteHoldingStore,
} from "dalbo-store-interface";
import { DALBO_SQLITE, sqliteKeeping } from "dalbo-store-sqlite";
import { nodeProcesses } from "dalbo/shared-test";
import { factsWaiting, jsonRootIn, storeFolderIn } from "#tests/helpers/realStores.ts";

/** Each store on disk looked after as `StoreKeeping` asks, with nothing said here of what it's kept in (slice-062d). */

export type Keeping = StoreKeeping<DalboFacts, FactStore<DalboFacts>, Agent>;

/** How each Evolu store here is opened: with no relay, and hardly a wait for one. */
export const EVOLU_GIVEN = {
  relay: NO_RELAY,
  clock: realClock,
  running: nodeProcesses.running,
  lockWait: TEN_SECONDS,
};
const evoluIn = evoluKeeping(DALBO_EVOLU, EVOLU_GIVEN);
const sqliteIn = sqliteKeeping(DALBO_SQLITE, { lockWait: TEN_SECONDS, timing: NODE_TIMING });

/** The ones that offer more than every store does, by what they offer: any other is refused, by name. */
type Offered = HeldStore | undefined;
const offeredBy =
  <T>(offers: ReadonlyMap<Offered, (folder: StoreFolder) => T>, what: Error["message"]) =>
  (top: FilePath, store: Offered): T => {
    const offered = offers.get(store);
    if (offered === undefined) throw new Error(`${String(store)} doesn't ${what}`);
    return offered(storeFolderIn(top));
  };
export const copyingIn = offeredBy<CopiesItself>(
  new Map<Offered, (folder: StoreFolder) => CopiesItself>([
    ["sqlite", sqliteIn],
    ["evolu", evoluIn],
  ]),
  "copy itself",
);
export const listingIn = offeredBy<KeepsItsList>(
  new Map<Offered, (folder: StoreFolder) => KeepsItsList>([["sqlite", sqliteIn]]),
  "keep a list of its migrations",
);
interface HoldsWrites {
  readonly opened: (author: Agent) => Promise<WriteHoldingStore<DalboFacts>>;
}
export const holdingIn = offeredBy<HoldsWrites>(
  new Map<Offered, (folder: StoreFolder) => HoldsWrites>([["sqlite", sqliteIn]]),
  "hold a write open",
);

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
