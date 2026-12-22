import { lockedOver, type Locking } from "../json/lockHeld.ts";
import type { DalboFacts } from "../schema.ts";
import type { FactStore } from "../store.ts";

/**
 * Evolu alone, its writes under the store folder's lock (slice-033, Design 7; C1; devalbo, 2026-12-22:
 * "no, we should add the lock and get this working clean/reliably for messaging"): two commands by one
 * author write one database, and Evolu's own lock is the process's, so without this one of them was
 * refused. A list takes no lock. In a pair or the trio, parity's order holds instead (`openEvolu`).
 */
export const folderLocked = (store: FactStore<DalboFacts>, by: Locking): FactStore<DalboFacts> => {
  const { locking, exclusive } = lockedOver(by);
  return {
    ...store,
    write: (facts) => locking(() => store.write(facts)),
    keep: (rows) => locking(() => store.keep(rows)),
    exclusive,
  };
};
