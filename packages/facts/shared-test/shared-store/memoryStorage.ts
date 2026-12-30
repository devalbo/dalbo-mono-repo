import { type DalboFacts, FACTS, type FactId, type FactType } from "#src/schema.ts";
import { memoryStore, type Row } from "#shared-test/memoryStore.ts";
import type { SharedStorage } from "./sharedStore.contract.ts";

/** Fresh storage for the memory store, which no other dalbo can open. */
export const memoryStorage = (): SharedStorage => {
  const rows = new Map<FactId, Row<DalboFacts>>();
  const refusing = new Set<FactType<DalboFacts>>();
  return {
    open: (author) => Promise.resolve(memoryStore({ facts: FACTS, rows }, author, { refusing })),
    other: null,
    otherApart: null,
    refusing: (type) => {
      refusing.add(type);
      return Promise.resolve(() => {
        refusing.delete(type);
        return Promise.resolve();
      });
    },
  };
};
