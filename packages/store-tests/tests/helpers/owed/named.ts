import { type HeldStore, JSONL_FS, STORE_FILES } from "dalbo-facts";
import {
  LineUnreadableError,
  StoreListDiffersError,
  StoreUnreadableError,
  StoreUnwritableError,
} from "dalbo-store-interface";

/** Which store an error says it's of, in what it holds and not in how it reads; null where it says none (slice-062d, `trouble-names-the-store`). */
export const storeNamedBy = (refused: Error): HeldStore | null => {
  if (refused instanceof StoreUnreadableError) return refused.store;
  if (refused instanceof StoreListDiffersError) return refused.store;
  // Neither has a class that's given out, and Evolu's no field for it: each is one store's alone.
  if (refused.name === "EvoluRefusedError") return "evolu";
  if (refused.name === "JsonRefusedError") return JSONL_FS;
  // Only a store kept in files has lines, by the contract.
  if (refused instanceof LineUnreadableError) return JSONL_FS;
  if (refused instanceof StoreUnwritableError)
    return refused.path.includes(`/${STORE_FILES.sqlite}`) ? "sqlite" : null;
  return null;
};
