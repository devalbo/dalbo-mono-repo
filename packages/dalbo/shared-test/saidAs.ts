import { type Agent, type DalboFacts, FACTS, type HeldStore, JSONL_FS } from "dalbo-facts";
import { heldOver, type HeldInMemory, memoryStore } from "dalbo-facts/shared-test";
import { type SaysOfItself, saysOfOne, type SaysWhatItNeverTakes } from "dalbo-store-interface";
import { lockedInMemory } from "dalbo-store-interface/shared-test";
import { failedWhereOf } from "#src/adapters/opening/failedWhere.ts";
import {
  type Combining,
  type LastStore,
  type ParityParts,
  saysTogether,
} from "dalbo-store-combined";

/** What a store in memory says beside its rows. */
type Said = SaysOfItself & SaysWhatItNeverTakes<DalboFacts>;

/** A store in memory, saying of itself what the real one does, by the same words (slice-062e). It takes a row of any size. */
export const saidAs = <T>(store: HeldStore, inMemory: T): T & Said => ({
  ...inMemory,
  neverTakes: () => null,
  ...saysOfOne({ store, pages: store === JSONL_FS, failedWhere: failedWhereOf(store) }),
});

/** SQLite's rows in memory, opened for `author`: a write held as the real one holds it, `failing` at its COMMIT. */
export const sqliteInMemory = (
  rows: Parameters<typeof memoryStore<DalboFacts>>[0]["rows"],
  author: Agent,
  failing?: () => boolean,
): HeldInMemory<DalboFacts> & Said => {
  const store = memoryStore({ facts: FACTS, rows }, author, {});
  return saidAs("sqlite", heldOver(store, rows, failing ?? (() => false)));
};

/** What the stores together say of themselves, of these. */
export const saidTogether = (stores: readonly HeldStore[]): SaysOfItself =>
  saysTogether(
    stores.map((store) => saidAs(store, {})),
    "sqlite",
  );

/** Stores put together by a test: said SQLite first, whatever one throws its own fault, and the folder's lock one that nobody else has. */
export const combining = (): Combining<DalboFacts> => ({
  order: ["sqlite", "evolu", JSONL_FS],
  isNotTheStores: () => false,
  noting: null,
  locked: lockedInMemory(),
  stillCurrent: () => Promise.resolve(),
});

/** Stores by their names, for a test. */
interface ByName {
  readonly sqlite: ParityParts<DalboFacts>["heldOpen"];
  readonly evolu: LastStore<DalboFacts>["store"];
  readonly json: ParityParts<DalboFacts>["takenBack"];
}

/** They as the stores together are given them: each by what it can do. */
export const partsBy = ({ sqlite, evolu, json }: ByName): ParityParts<DalboFacts> => ({
  heldOpen: sqlite,
  takenBack: json,
  last: { store: evolu, copiedBy: "its-author" },
});
