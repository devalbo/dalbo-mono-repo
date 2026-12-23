import { type HeldStore, JSONL_FS } from "../../src/stores/storeWhere.ts";
import { z } from "zod";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { measureValueSchema } from "../../src/kinds/brands.ts";
import type { LockWait } from "../../src/stores/lockWait.ts";
import type { DalboFacts, FactType } from "../../src/schema.ts";
import type { Agent } from "../../src/sliceSchema.ts";
import type { DisposableStore } from "../../src/stores/store.ts";

/** slice-031a's contract as code, and slice-031b's: what the shared store test is given, by each store's own package and by `dalbo`. */

/** Each kind of store the shared test runs on; `memory`, the tests' own, has no other dalbo. */
export const sharedStoreSchema = z.enum([
  "memory",
  "sqlite",
  "evolu",
  "jsonl-fs",
  "sqlite and evolu",
  "sqlite and jsonl-fs",
  "evolu and jsonl-fs",
  "all three",
]);
export type SharedStore = Inferred<typeof sharedStoreSchema>;

/** A store the shared test opens for real: every one but the tests' own in memory. */
export type RealStore = Exclude<SharedStore, "memory">;

/** The stores each opens. */
export const HOLDS: Readonly<Record<RealStore, readonly HeldStore[]>> = {
  sqlite: ["sqlite"],
  evolu: ["evolu"],
  "jsonl-fs": [JSONL_FS],
  "sqlite and evolu": ["sqlite", "evolu"],
  "sqlite and jsonl-fs": ["sqlite", JSONL_FS],
  "evolu and jsonl-fs": ["evolu", JSONL_FS],
  "all three": ["sqlite", "evolu", JSONL_FS],
};

/**
 * What a body that throws after its write leaves. `undone`: nothing of it. `kept`: what it wrote. `differs`: some stores
 * have it, so the next list is `StoreParityError` till they're copied. That's a known fault, not a promise (item 206).
 */
export const thrownBodySchema = z.enum(["undone", "kept", "differs"]);
export type ThrownBody = Inferred<typeof thrownBodySchema>;

/** What each does today. A `differs` is also a store whose list, during another's write, waits for it. */
export const THROWN_BODY: Readonly<Record<SharedStore, ThrownBody>> = {
  memory: "kept",
  sqlite: "undone",
  evolu: "kept",
  "jsonl-fs": "kept",
  "sqlite and evolu": "differs",
  "sqlite and jsonl-fs": "differs",
  "evolu and jsonl-fs": "kept",
  "all three": "differs",
};

export const errorNameSchema = defaultBranded("ErrorName", z.string().min(1)).schema();

/** How what the other dalbo began has ended. */
export const otherEndedSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("listed"), count: measureValueSchema }),
  z.strictObject({ is: z.literal("done") }),
  z.strictObject({ is: z.literal("refused"), error: errorNameSchema }),
]);
export type OtherEnded = Inferred<typeof otherEndedSchema>;

/** Another dalbo on the same storage. For SQLite it's a process of its own, since its wait stops the process that waits; in `dalbo-store-tests`, always. */
export interface OtherDalbo extends AsyncDisposable {
  /**
   * Begun, not ended. `write` and `keep` each put a slice of its own there, by its author, never one it has put before.
   * Disposed, it closes its store, then exits: Evolu keeps a process alive 3 s more.
   */
  readonly begin: (
    what: "write" | "keep" | "list",
  ) => Promise<{ readonly ended: Promise<OtherEnded> }>;
}

/** Fresh storage, for one test. */
export interface SharedStorage {
  /** Opened by the store's own maker in its package; in `dalbo-store-tests`, as a command opens it: `Facts.look`, judged, then `Facts.open`. All in this process. */
  readonly open: (author: Agent, lockWait: LockWait) => Promise<DisposableStore<DalboFacts>>;
  /** None for `memory`, which no other process can open: its cases with another dalbo aren't run. */
  readonly other: ((author: Agent, lockWait: LockWait) => Promise<OtherDalbo>) | null;
  /**
   * The other dalbo that's always a process of its own, or as good as one: what's listed is what it wrote, seen by looking,
   * never by being told (slice-031b). Two Evolu stores in one process learn of each other's writes through Evolu itself, so
   * a store that never looked again would pass. The same as `other` where that's already apart.
   */
  readonly otherApart: SharedStorage["other"];
  /**
   * From now till it's lifted, a write with a fact of that type is refused by every store in the set, each by a real
   * fault of its own: SQLite's trigger; the JSON store's and Evolu's folders read only, which refuses any write.
   */
  readonly refusing: (type: FactType<DalboFacts>) => Promise<() => Promise<void>>;
}
export type FreshStorage = (store: SharedStore) => Promise<SharedStorage>;
