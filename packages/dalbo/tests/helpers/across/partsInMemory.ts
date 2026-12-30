import { lockedInMemory } from "dalbo-store-interface/shared-test";
import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { devParityStore, type LastStore } from "dalbo-store-combined";
import { combining, partsBy, saidAs } from "#shared-test/saidAs.ts";
import type { PagesStore } from "#src/facts/layout/keeping.ts";
import type { SqliteStore } from "dalbo-store-sqlite";
import {
  type DalboFacts,
  FACTS,
  type FactId,
  type FactOf,
  type FactType,
  agentSchema,
  type Written,
  type HeldStore,
  JSONL_FS,
} from "dalbo-facts";
import { idOf, heldOver, memoryStore, type MemoryStore, type Row } from "dalbo-facts/shared-test";
import { type Gate, gate } from "./turns.ts";

/**
 * Parity's stores in memory, the pair's or the trio's, under one lock: each list and each taking of
 * the lock counted, and a row landing as a write does, whole, holding the lock (the contract's C14).
 * A row's id is worked out at once, not on a thread as dalbo's is, so a seed gives one order, however busy the machine.
 */

export const AUTHOR = agentSchema.parse("agent-a");
type Fact = FactOf<DalboFacts>;
type Rows = Map<FactId, Row<DalboFacts>>;

/** How many times a store was asked for something. */
const times = counted("times asked", z.int().nonnegative());
type Times = Inferred<typeof times>;
const NONE = times.parse(0);

export interface PartsOptions {
  /** Run between the asking of a list and its rows, and again after them; nothing unless given. */
  readonly pause?: (store: HeldStore, type: FactType<DalboFacts>) => Promise<void>;
  /** What the lock does when it's asked for, in place of being given. */
  readonly refusing?: () => Error | null;
}

/** SQLite's part is its own store whole, as `Facts` opens it, with its `rewrite`. */
interface Parts {
  readonly sqlite: SqliteStore<DalboFacts> | null;
  readonly evolu: LastStore<DalboFacts>["store"];
  readonly json: PagesStore | null;
}

export interface PartsInMemory {
  readonly parts: Parts;
  readonly parity: ReturnType<typeof devParityStore<DalboFacts>>;
  /** How many times `exclusive` was taken, a landing's own left out. */
  readonly taken: () => Times;
  /** How many times each store was listed, of any kind. */
  readonly listed: Readonly<Record<HeldStore, Times>>;
  /** The row in every store, `between` run after each, the lock held throughout. */
  readonly land: (fact: Fact, between?: () => Promise<void>) => Promise<void>;
  /** The row in the first store alone, as nothing will mend. */
  readonly strand: (fact: Fact) => Promise<FactId>;
}

const heldWrite = async (written: Promise<Written>): ReturnType<PagesStore["writeHeld"]> => {
  const done = await written;
  return { ...done, undo: () => Promise.resolve() };
};
const never = (): Promise<never> => Promise.reject(new Error("no check here asks for it"));

const jsonOver = (store: MemoryStore<DalboFacts>, lock: Gate["run"]): PagesStore => {
  const held = lockedInMemory();
  return {
    ...saidAs(JSONL_FS, store),
    exclusive: (body) => lock(() => held.exclusive(body)),
    writeHeld: (facts) => heldWrite(store.write(facts)),
    keepHeld: (rows) => heldWrite(store.keep(rows)),
    // Its hold is the running `exclusive`'s, which has the lock that's counted.
    locking: held.locking,
    everyPage: never,
    staging: never,
    pagesLeft: never,
    fileIs: () => "neither",
  };
};

/**
 * The lock as an opened store gives it: taken once at a time, as SQLite's `BEGIN` is, so parity asks
 * in turn or this fails; refused when `refusing` says.
 */
const askedOnce = (lock: Gate, refusing: () => Error | null): Gate["run"] => {
  let taking = false;
  return async (body) => {
    const refused = refusing();
    if (refused !== null) throw refused;
    if (taking) throw new Error("exclusive asked for while this store already has it");
    taking = true;
    try {
      return await lock.run(body);
    } finally {
      taking = false;
    }
  };
};

/** Parity's stores, SQLite's rows and lock with them: the one lock is the outermost store's, JSON's in the trio. */
const partsOf = (
  over: "pair" | "trio",
  storeOf: (name: HeldStore) => MemoryStore<DalboFacts>,
  sqliteRows: Rows,
  asked: Gate["run"],
): Parts => ({
  sqlite: {
    ...saidAs("sqlite", heldOver(storeOf("sqlite"), sqliteRows)),
    stillItsList: () => Promise.resolve(),
    exclusive: over === "trio" ? (body) => body() : asked,
  },
  evolu: saidAs("evolu", storeOf("evolu")),
  json: over === "trio" ? jsonOver(storeOf(JSONL_FS), asked) : null,
});

/** Which store is listed, where its count is, and what's run round each. */
interface Listing extends Required<Pick<PartsOptions, "pause">> {
  readonly name: HeldStore;
  readonly listed: Record<HeldStore, Times>;
}

/** `store`, each list asked of it counted, and paused round: before its rows are read, and after. */
const listingCounted = (
  store: MemoryStore<DalboFacts>,
  { name, listed, pause }: Listing,
): MemoryStore<DalboFacts> => ({
  ...store,
  list: async (type) => {
    listed[name] = times.parse(listed[name] + 1);
    await pause(name, type);
    const found = await store.list(type);
    await pause(name, type);
    return found;
  },
});

export const partsInMemory = (
  over: "pair" | "trio",
  { pause = () => Promise.resolve(), refusing = () => null }: PartsOptions = {},
): PartsInMemory => {
  const rows: Record<HeldStore, Rows> = {
    sqlite: new Map(),
    evolu: new Map(),
    [JSONL_FS]: new Map(),
  };
  const listed: Record<HeldStore, Times> = { sqlite: NONE, evolu: NONE, [JSONL_FS]: NONE };
  const lock = gate();
  let landings = 0;
  const countedOf = (name: HeldStore): MemoryStore<DalboFacts> =>
    listingCounted(memoryStore({ facts: FACTS, rows: rows[name] }, AUTHOR), {
      name,
      listed,
      pause,
    });
  const names: readonly HeldStore[] =
    over === "trio" ? ["sqlite", "evolu", JSONL_FS] : ["sqlite", "evolu"];
  const parts = partsOf(over, countedOf, rows.sqlite, askedOnce(lock, refusing));
  const put = (fact: Fact, name: HeldStore): FactId => {
    const id = idOf(fact, AUTHOR);
    rows[name].set(id, { fact, author: AUTHOR });
    return id;
  };
  return {
    parts,
    parity: devParityStore(partsBy(parts), combining()),
    taken: () => times.parse(lock.asked() - landings),
    listed,
    land: (fact, between = () => Promise.resolve()) => {
      landings += 1;
      return lock.run(async () => {
        for (const name of names) {
          put(fact, name);
          await between();
        }
      });
    },
    strand: (fact) => Promise.resolve(put(fact, "sqlite")),
  };
};

/**
 * A `pause` that lands each kind's row once, between its first two stores' lists: whichever store is
 * asked first gives its rows as they were, and any other waits till the row has landed. `landed` is
 * told as one does, and may hold the others back.
 */
export const landingBetween = (
  land: (type: FactType<DalboFacts>) => Promise<void>,
  landed: (type: FactType<DalboFacts>) => Promise<void> = () => Promise.resolve(),
): NonNullable<PartsOptions["pause"]> => {
  const firsts = new Map<
    FactType<DalboFacts>,
    { readonly store: HeldStore; readonly done: Promise<void> }
  >();
  const starts = new Map<FactType<DalboFacts>, () => void>();
  return async (store, type) => {
    const first = firsts.get(type);
    if (first === undefined) {
      const { promise: started, resolve: start } = Promise.withResolvers<null>();
      const done = started.then(async () => {
        await land(type);
        await landed(type);
      });
      firsts.set(type, { store, done });
      starts.set(type, () => {
        start(null);
      });
      return;
    }
    // The first store's rows are read: now the row lands, and only then is any other store read.
    if (first.store === store) starts.get(type)?.();
    await first.done;
  };
};
