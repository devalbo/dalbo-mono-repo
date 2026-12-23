import { devParityStore } from "../../../src/facts/devParityStore.ts";
import type { JsonStore, JsonWritten } from "../../../src/facts/json/jsonStore.ts";
import type { ParityParts } from "../../../src/facts/parity/writes.ts";
import {
  type DalboFacts,
  FACTS,
  type FactId,
  type FactOf,
  type FactType,
} from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import type { FactStore, Written } from "../../../src/facts/store.ts";
import { type HeldStore, JSONL_FS } from "../../../src/facts/storeWhere.ts";
import { JSON_ROOT } from "../../helpers/json/jsonStores.ts";
import { idOf } from "../../helpers/idOf.ts";
import { heldOver, memoryStore, type Row } from "../../helpers/memoryStore.ts";
import { type Gate, gate } from "./turns.ts";

/**
 * Parity's stores in memory, the pair's or the trio's, under one lock: each list and each taking of
 * the lock counted, and a row landing as a write does, whole, holding the lock (the contract's C14).
 * A row's id is worked out at once, not on a thread as dalbo's is, so a seed gives one order, however busy the machine.
 */

export const AUTHOR = agentSchema.parse("agent-a");
type Fact = FactOf<DalboFacts>;
type Rows = Map<FactId, Row<DalboFacts>>;

export interface PartsOptions {
  /** Run between the asking of a list and its rows, and again after them; nothing unless given. */
  readonly pause?: (store: HeldStore, type: FactType<DalboFacts>) => Promise<void>;
  /** What the lock does when it's asked for, in place of being given. */
  readonly refusing?: () => Error | null;
}

export interface PartsInMemory {
  readonly parts: ParityParts<DalboFacts>;
  readonly parity: ReturnType<typeof devParityStore<DalboFacts>>;
  /** How many times `exclusive` was taken, a landing's own left out. */
  readonly taken: () => number;
  /** How many times each store was listed, of any kind. */
  readonly listed: Readonly<Record<HeldStore, number>>;
  /** The row in every store, `between` run after each, the lock held throughout. */
  readonly land: (fact: Fact, between?: () => Promise<void>) => Promise<void>;
  /** The row in the first store alone, as nothing will mend. */
  readonly strand: (fact: Fact) => Promise<FactId>;
}

const heldWrite = async (written: Promise<Written>): Promise<JsonWritten> => ({
  ...(await written),
  undo: () => Promise.resolve(),
  pages: () => Promise.resolve(),
});
const never = (): Promise<never> => Promise.reject(new Error("no check here asks for it"));

const jsonOver = (store: FactStore<DalboFacts>, lock: Gate["run"]): JsonStore<DalboFacts> => ({
  ...store,
  exclusive: lock,
  writeHeld: (facts) => heldWrite(store.write(facts)),
  keepHeld: (rows) => heldWrite(store.keep(rows)),
  locking: never,
  everyPage: never,
  staging: never,
  root: JSON_ROOT,
});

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
  counted: (name: HeldStore) => FactStore<DalboFacts>,
  sqliteRows: Rows,
  asked: Gate["run"],
): ParityParts<DalboFacts> => ({
  sqlite: {
    ...heldOver(counted("sqlite"), sqliteRows),
    exclusive: over === "trio" ? (body) => body() : asked,
  },
  evolu: counted("evolu"),
  json: over === "trio" ? jsonOver(counted(JSONL_FS), asked) : null,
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
  const listed: Record<HeldStore, number> = { sqlite: 0, evolu: 0, [JSONL_FS]: 0 };
  const lock = gate();
  let landings = 0;
  const counted = (name: HeldStore): FactStore<DalboFacts> => {
    const store = memoryStore(FACTS, rows[name], AUTHOR);
    return {
      ...store,
      list: async (type) => {
        listed[name] += 1;
        await pause(name, type);
        const found = await store.list(type);
        await pause(name, type);
        return found;
      },
    };
  };
  const names: readonly HeldStore[] =
    over === "trio" ? ["sqlite", "evolu", JSONL_FS] : ["sqlite", "evolu"];
  const parts = partsOf(over, counted, rows.sqlite, askedOnce(lock, refusing));
  const put = (fact: Fact, name: HeldStore): FactId => {
    const id = idOf(fact, AUTHOR);
    rows[name].set(id, { fact, author: AUTHOR });
    return id;
  };
  return {
    parts,
    parity: devParityStore(parts),
    taken: () => lock.asked() - landings,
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
  const firsts = new Map<string, { readonly store: HeldStore; readonly done: Promise<void> }>();
  const starts = new Map<string, () => void>();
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
