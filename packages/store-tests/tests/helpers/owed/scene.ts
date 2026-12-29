import type { ShownWords } from "dalbo-brands";
import type { Agent, DalboFacts, FactOf, FactType, KeptOf, StoredOf } from "dalbo-facts";
import type { SharedStore } from "dalbo-facts/shared-test";
import { QuickPickleWorld } from "quickpickle";
import type { Opened } from "#tests/helpers/readThenWrite/numbered.ts";
import type { Another, Begun } from "./another.ts";
import { type Storage, storageOf } from "./storage.ts";
import { ME, type StepWord } from "./words.ts";

/** A scenario of what every store owes: its store, who has it open, and what came of what was done (slice-062d). */

/** One thing of a scenario's, put there by a step and read by a later one. */
export interface Slot<T> {
  readonly set: (it: T) => void;
  readonly get: () => T;
}
export const slot = <T>(what: Error["message"]): Slot<T> => {
  const held = new Map<null, { readonly it: T }>();
  return {
    set: (it) => {
      held.set(null, { it });
    },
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
/** Two others on one store. */
export interface Met {
  readonly storage: Storage;
  readonly both: readonly Another[];
}

/** What a scenario has, a thing at a time as its steps give it. */
export interface Scene {
  readonly made: (kind: SharedStore) => Promise<Storage>;
  /** Everything it opened let go. */
  readonly closes: () => Promise<void>;
  readonly storage: Slot<Storage>;
  /** The scenario's store, open as me: opened when a step first asks for it, and not before. */
  readonly mine: () => Promise<Opened>;
  /** Opened as me now, whatever was open before. */
  readonly opensAgain: () => Promise<Opened>;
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
  const opensAgain = () => {
    const opened = storage.get().opened(ME);
    mine.set(null, opened);
    return opened;
  };
  return {
    closes: () => closing.disposeAsync(),
    made: (kind) => storageOf(kind, closing),
    storage,
    mine: () => mine.get(null) ?? opensAgain(),
    opensAgain,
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
