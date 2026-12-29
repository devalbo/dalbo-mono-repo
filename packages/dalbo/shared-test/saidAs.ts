import { type Agent, type DalboFacts, FACTS, type HeldStore, JSONL_FS } from "dalbo-facts";
import { heldOver, type HeldInMemory, memoryStore } from "dalbo-facts/shared-test";
import { type SaysOfItself, saysOfOne } from "dalbo-store-interface";
import { failedWhereOf } from "#src/adapters/opening/failedWhere.ts";
import type { Combining } from "#src/facts/devParityStore.ts";
import { saysTogether } from "#src/facts/parity/says.ts";

/** A store in memory, saying of itself what the real one does, by the same words (slice-062e). */
export const saidAs = <T>(store: HeldStore, inMemory: T): T & SaysOfItself => ({
  ...inMemory,
  ...saysOfOne({ store, pages: store === JSONL_FS, failedWhere: failedWhereOf(store) }),
});

/** SQLite's rows in memory, opened for `author`: a write held as the real one holds it, `failing` at its COMMIT. */
export const sqliteInMemory = (
  rows: Parameters<typeof memoryStore<DalboFacts>>[1],
  author: Agent,
  failing?: () => boolean,
): HeldInMemory<DalboFacts> & SaysOfItself => {
  const store = memoryStore(FACTS, rows, author);
  return saidAs("sqlite", heldOver(store, rows, failing));
};

/** What the stores together say of themselves, of these. */
export const saidTogether = (stores: readonly HeldStore[]): SaysOfItself =>
  saysTogether(stores.map((store) => saidAs(store, {})));

/** Stores put together by a test: said SQLite first, and whatever one throws its own fault. */
export const COMBINING: Combining = {
  order: ["sqlite", "evolu", JSONL_FS],
  isNotTheStores: () => false,
};
