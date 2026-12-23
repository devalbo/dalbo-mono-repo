import { type StoreSet, storeSetSchema } from "./sets.contract.ts";

/**
 * The store set the scenarios run in: its project's `DALBO_FEATURE_STORE` (vitest.scenarios.config.ts;
 * slice-003a1, Design 1), which every scenario's commands are run with; a project without one is refused,
 * never defaulted.
 */
export const setStore = (): StoreSet => {
  const raw = process.env["DALBO_FEATURE_STORE"];
  if (raw === undefined) {
    throw new Error("the features run in a set: DALBO_FEATURE_STORE names its store");
  }
  return storeSetSchema.parse(raw);
};

/** The set's store as `DALBO_STORE` has it: the id in the config `init` makes, `parity` for all of them together. */
export const setStoreId = (): Exclude<StoreSet, "all-together"> | "parity" => {
  const set = setStore();
  return set === "all-together" ? "parity" : set;
};

/** The set's words for where a write went: `{{store}}` within a doc string's line. */
export const storeWords = (): string => {
  const set = setStore();
  return set === "all-together" ? "sqlite, evolu and jsonl-fs" : set;
};
