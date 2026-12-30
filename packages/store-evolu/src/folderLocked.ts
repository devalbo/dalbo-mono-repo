import {
  addedSinceIn,
  type AskedById,
  lockedOver,
  type Locking,
  type DalboFacts,
  type FactStore,
  type Look,
  type Readings,
  readTogetherOver,
} from "dalbo-facts";
import type { SaysOfItself } from "dalbo-store-interface";

/**
 * Evolu alone, its writes under the store folder's lock (slice-033, Design 7; C1; devalbo, 2026-12-22:
 * "no, we should add the lock and get this working clean/reliably for messaging"): two commands by one
 * author write one database, and Evolu's own lock is the process's, so without this one of them was
 * refused. A list takes no lock, and nor do its kinds read together, but where they won't settle (slice-033c). In a pair or the trio, parity's order holds instead (`openEvolu`).
 */
export const folderLocked = (
  store: FactStore<DalboFacts> & Look<DalboFacts> & AskedById<DalboFacts> & SaysOfItself,
  by: Locking,
): FactStore<DalboFacts> & Readings<DalboFacts> & AskedById<DalboFacts> & SaysOfItself => {
  const { locking, exclusive } = lockedOver(by);
  return {
    ...store,
    write: (facts) => locking(() => store.write(facts)),
    keep: (rows) => locking(() => store.keep(rows)),
    exclusive,
    readTogether: readTogetherOver({
      look: () => Promise.resolve(store),
      // A write is one of Evolu's own transactions, in one author's file: all there or not at all.
      halfWritten: () => Promise.resolve(false),
      underTheLock: (body) => locking(() => body(store)),
    }),
    addedSince: addedSinceIn(store),
    writeUnderWayEnds: () => locking(() => Promise.resolve()),
  };
};
