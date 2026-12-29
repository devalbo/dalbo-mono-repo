import type { ShownWords } from "dalbo-brands";
import {
  type Agent,
  type DalboFacts,
  type DurationMs,
  type FactOf,
  type FactType,
  type HeldStore,
  type KeptOf,
  type LockWait,
  type StoredOf,
  TEN_SECONDS,
} from "dalbo-facts";
import type { RealStore, SharedStore } from "dalbo-facts/shared-test";
import { QuickPickleWorld } from "quickpickle";
import type { Opened } from "#tests/helpers/readThenWrite/numbered.ts";
import type { Another, Begun } from "#tests/helpers/owed/running/another.ts";
import type { Many } from "#tests/helpers/owed/running/told.ts";
import type { ListFound, RowAsWritten } from "dalbo-store-interface";
import type { Files } from "./files.ts";
import { type OnDisk, onDisk, type Storage, storageOf } from "./storage.ts";
import { ME, type StepWord } from "./words.ts";

/** A scenario of what every store owes: its store, who has it open, and what came of what was done (slice-062d). */

/** One thing of a scenario's, put there by a step and read by a later one. */
export interface Slot<T> {
  readonly set: (it: T) => void;
  readonly get: () => T;
  /** Null where no step has given it. */
  readonly has: () => T | null;
}
export const slot = <T>(what: Error["message"]): Slot<T> => {
  const held = new Map<null, { readonly it: T }>();
  return {
    set: (it) => {
      held.set(null, { it });
    },
    has: () => held.get(null)?.it ?? null,
    get: () => {
      const has = held.get(null);
      if (has === undefined) throw new Error(`no step has given ${what} yet`);
      return has.it;
    },
  };
};

export type Listed = readonly StoredOf<DalboFacts, FactType<DalboFacts>>[];
/** What came of a write: what it says it wrote, or why it was refused. */
export type Came = Awaited<ReturnType<Opened["write"]>> | Error;

/** The slices and the states read together, by their names and their notes, which are the slices' names. */
export interface Reading {
  readonly slices: readonly StoredOf<DalboFacts, "sliceAdded">["sliceName"][];
  readonly states: readonly StoredOf<DalboFacts, "sliceStateSet">["note"][];
}

/** A fact by its name, and who signed it. */
export interface Named {
  readonly fact: StepWord;
  readonly signed: Agent | null;
}
type Lasted = ReturnType<typeof performance.now>;
/** A store, when its writer was killed, and what it lists since. */
export interface Killed {
  readonly disk: OnDisk;
  readonly when: "before it began" | "once it was seen" | "once it was told" | "by time";
  readonly lists: readonly StepWord[];
}
/** The rows of two readings, or of two stores, as they were written. */
export interface AsWritten {
  readonly first: readonly RowAsWritten[];
  readonly second: readonly RowAsWritten[];
}
/** Two others on one store. */
export interface Met {
  readonly storage: Storage;
  readonly both: readonly Another[];
}

/** What a scenario has, a thing at a time as its steps give it. */
export interface Scene {
  readonly made: (kind: SharedStore) => Promise<Storage>;
  /** One on disk that isn't made yet. */
  readonly unmade: (kind: RealStore) => OnDisk;
  /** Everything it opened let go. */
  readonly closes: () => Promise<void>;
  readonly storage: Slot<Storage>;
  /** The scenario's store, open as me: opened when a step first asks for it, and not before. */
  readonly mine: () => Promise<Opened>;
  /** Opened as me now, whatever was open before, waiting so long for a lock. */
  readonly opensAgain: (lockWait: LockWait) => Promise<Opened>;
  /** What I have open closed, if I have. */
  readonly letsGo: () => Promise<void>;
  /** The scenario's store where it's on disk, made or not. */
  readonly disk: Slot<OnDisk>;
  /** Other folders there are, and whether a store was there in each of two. */
  readonly other: Slot<OnDisk>;
  readonly tried: Slot<readonly OnDisk[]>;
  readonly there: Slot<Readonly<{ first: boolean; second: boolean }>>;
  /** What I was refused by, or null where I wasn't. */
  readonly refused: Slot<Error | null>;
  /** The store whose files were made wrong, and what lets them be written again. */
  readonly wrong: Slot<HeldStore>;
  readonly putRight: Slot<() => void>;
  /** Stores whose writers were killed, by when. */
  readonly killed: Slot<readonly Killed[]>;
  /** So many writes another had done as something began, the names a store lists, and what I was told. */
  readonly before: Slot<Many>;
  readonly names: Slot<readonly StepWord[]>;
  readonly said: Slot<readonly StepWord[]>;
  readonly asWritten: Slot<AsWritten>;
  /** Which migrations each of two stores has had. */
  readonly lists: Slot<Readonly<{ first: ListFound; second: ListFound }>>;
  /** What a step let begin, and another step ends. */
  readonly letGo: Slot<() => Promise<void>>;
  /** Each file of a store as it was at a step, by its path. */
  readonly files: Slot<Files>;
  /** How long a whole write took another, in ms. */
  readonly lasted: Slot<Lasted>;
  /** As whom I open a store, and how long I wait for it. */
  readonly asMe: readonly [Agent, LockWait];
  /** How long what I asked for last took. */
  readonly took: Slot<DurationMs>;
  readonly another: Slot<Another>;
  readonly going: Slot<Begun>;
  readonly met: Slot<readonly Met[]>;
  readonly asBothBegan: Slot<readonly ShownWords[]>;
  readonly came: Slot<Came>;
  readonly brought: Slot<readonly KeptOf<DalboFacts>[]>;
  readonly facts: Slot<readonly FactOf<DalboFacts>[]>;
  readonly listed: Slot<Listed>;
  /** Every fact of a store as a scenario names it, a state by its note, which is its slice's name; and whose. */
  readonly every: Slot<readonly Named[]>;
  readonly readings: Slot<readonly Reading[]>;
}
const sceneOf = (): Scene => {
  const closing = new AsyncDisposableStack();
  const storage = slot<Storage>("a store");
  const mine = new Map<null, Promise<Opened>>();
  const opensAgain = (lockWait: LockWait) => {
    const opened = storage.get().opened(ME, lockWait);
    mine.set(null, opened);
    return opened;
  };
  return {
    closes: () => closing.disposeAsync(),
    made: (kind) => storageOf(kind, closing),
    unmade: (kind) => onDisk(kind, closing),
    storage,
    mine: () => mine.get(null) ?? opensAgain(TEN_SECONDS),
    opensAgain,
    letsGo: async () => {
      const open = await mine.get(null);
      mine.clear();
      await open?.[Symbol.asyncDispose]();
    },
    disk: slot<OnDisk>("a store on disk"),
    other: slot<OnDisk>("another folder"),
    tried: slot<readonly OnDisk[]>("stores made by two at once"),
    there: slot<Readonly<{ first: boolean; second: boolean }>>("whether a store is there"),
    refused: slot<Error | null>("what I was told"),
    wrong: slot<HeldStore>("a store with its files wrong"),
    putRight: slot<() => void>("a store that's shut to writing"),
    killed: slot<readonly Killed[]>("stores whose writers were killed"),
    before: slot<Many>("how much was written before"),
    names: slot<readonly StepWord[]>("names listed"),
    said: slot<readonly StepWord[]>("what a write said"),
    asWritten: slot<AsWritten>("rows as they were written"),
    lists: slot<Readonly<{ first: ListFound; second: ListFound }>>("two lists of migrations"),
    letGo: slot<() => Promise<void>>("something held open"),
    files: slot<Files>("a store's files"),
    lasted: slot<Lasted>("how long a write took"),
    asMe: [ME, TEN_SECONDS],
    took: slot<DurationMs>("how long it took"),
    another: slot<Another>("another dalbo"),
    came: slot<Came>("a write"),
    brought: slot<readonly KeptOf<DalboFacts>[]>("another store's rows"),
    facts: slot<readonly FactOf<DalboFacts>[]>("facts to write"),
    listed: slot<Listed>("a list"),
    met: slot<readonly Met[]>("two others on a store"),
    asBothBegan: slot<readonly ShownWords[]>("two others at once"),
    going: slot<Begun>("what another dalbo is doing"),
    every: slot<readonly Named[]>("all a store holds"),
    readings: slot<readonly Reading[]>("readings"),
  };
};

export class StoreWorld extends QuickPickleWorld {
  readonly scene = sceneOf();
}
/** The rows under a step, each by its columns' names. */
export interface Table {
  readonly hashes: () => readonly Readonly<Record<StepWord, StepWord>>[];
}
/** As much of it as a step is given. */
export interface Told {
  readonly scene: Scene;
}

/** The scenario's store made, empty, and open to nobody. */
export const begins = async ({ scene }: Told, kind: SharedStore): Promise<void> => {
  if (kind !== "memory") {
    const disk = scene.unmade(kind);
    await disk.makes();
    scene.disk.set(disk);
    scene.storage.set(disk);
    return;
  }
  const storage = await scene.made(kind);
  scene.storage.set(storage);
};

/** Every row of a kind, as a command reads it. */
export const listedIn = async <K extends FactType<DalboFacts>>(
  store: Opened,
  kind: K,
): Promise<readonly StoredOf<DalboFacts, K>[]> => {
  const { rows } = await store.readOnly({
    begins: "now",
    first: () => Promise.resolve(null),
    kinds: [kind],
  });
  return rows.list(kind);
};
