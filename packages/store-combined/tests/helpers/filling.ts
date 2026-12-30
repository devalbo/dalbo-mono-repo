import {
  type Agent,
  type DalboFacts,
  FACT_TYPES,
  type FactOf,
  type FactStore,
  FACTS,
  type HeldStore,
  JSONL_FS,
} from "dalbo-facts";
import { idOf, memoryStore } from "dalbo-facts/shared-test";
import { type FilledWith, type MadeAgain, severalWhole, type ToFill } from "dalbo-store-combined";
import type { SeveralKeptWhole } from "dalbo-store-interface";
import type { RowsInMemory } from "dalbo-store-interface/shared-test";
import { type NotesInMemory, type NoteSteps, notesInMemory } from "#tests/helpers/notes.ts";
import { ME, TRIO } from "#tests/helpers/together.ts";

/** Stores in memory to be made whole, each with rows of its own (slice-062h, Design 2). */

export interface Row {
  readonly fact: FactOf<DalboFacts>;
  readonly author: Agent | null;
}
type InEach = Readonly<Partial<Record<HeldStore, readonly Row[]>>>;

/** What goes wrong, or is looked at, in one of them. */
export interface Asked {
  readonly at: HeldStore;
  /** In place of its own `keep`, or as it closes. */
  readonly keep?: () => Promise<never>;
  readonly closes?: () => Promise<void>;
  /** Lost, and how it's made again. */
  readonly again?: Partial<Pick<MadeAgain<DalboFacts>, "placed" | "isApart">>;
  readonly begins?: () => Promise<never>;
  /** Rows it's known never to take. */
  readonly neverTakes?: readonly Row[];
}

export interface Filling {
  readonly whole: SeveralKeptWhole;
  /** The stores that hold a row, by its fact. */
  readonly holding: (row: Row) => readonly HeldStore[];
  /** Each opened, kept to and closed, in turn. */
  readonly steps: () => readonly `${HeldStore} ${"opened" | "closed" | "placed"}`[];
  readonly notes: NotesInMemory;
}

/** Whatever a store throws is its own fault. */
export const isAlwaysTheStores: FilledWith<DalboFacts>["isNotTheStores"] = () => false;

const rowsOf = (rows: readonly Row[]): RowsInMemory =>
  new Map(rows.map((row) => [idOf(row.fact, row.author), row]));

type Step = ReturnType<Filling["steps"]>[number];
/** What's asked of one, and where its steps are told. */
interface Looked {
  readonly told: Asked | undefined;
  readonly step: (step: Step) => void;
}

const fillOf = (
  store: HeldStore,
  rows: RowsInMemory,
  { told, step }: Looked,
): ToFill<DalboFacts> => {
  const kept = memoryStore({ facts: FACTS, rows }, ME, { ownRowsOnly: store === "evolu" });
  const opened = (): Promise<FactStore<DalboFacts>> => {
    step(`${store} opened`);
    return Promise.resolve({
      ...kept,
      keep: told?.keep ?? kept.keep,
      [Symbol.asyncDispose]: async () => {
        step(`${store} closed`);
        await told?.closes?.();
      },
    });
  };
  const again = told?.again;
  const placed = async () => {
    step(`${store} placed`);
    await again?.placed?.();
  };
  const made = { opened, placed, isApart: again?.isApart ?? false };
  return {
    store,
    copiedBy: store === "evolu" ? "its-author" : "anybody",
    neverTakes: new Set((told?.neverTakes ?? []).map(({ fact, author }) => idOf(fact, author))),
    opened,
    lost:
      again === undefined && told?.begins === undefined
        ? null
        : () => told?.begins?.() ?? Promise.resolve(made),
  };
};
/** The stores, `asked` told of some, and `isNotTheStores` saying what's nobody's fault. */
export const filling = (
  had: InEach,
  asked: readonly Asked[],
  isNotTheStores: FilledWith<DalboFacts>["isNotTheStores"],
  ...noteSteps: readonly Partial<NoteSteps>[]
): Filling => {
  const notes = notesInMemory(noteSteps[0] ?? {});
  const steps = new Set<Step>();
  const rows = {
    sqlite: rowsOf(had.sqlite ?? []),
    evolu: rowsOf(had.evolu ?? []),
    [JSONL_FS]: rowsOf(had[JSONL_FS] ?? []),
  };
  const step = (one: Step) => {
    steps.add(one);
  };
  const stores = TRIO.filter((store) => had[store] !== undefined).map((store) =>
    fillOf(store, rows[store], { told: asked.find(({ at }) => at === store), step }),
  );
  return {
    whole: severalWhole<DalboFacts>(stores, {
      kinds: FACT_TYPES,
      factIn: notes.noting.factIn,
      notes: notes.noting.notes,
      isNotTheStores,
    }),
    holding: ({ fact, author }) => TRIO.filter((store) => rows[store].has(idOf(fact, author))),
    steps: () => [...steps],
    notes,
  };
};
