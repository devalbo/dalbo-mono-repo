import {
  type AskedById,
  type DalboFacts,
  type FactStore,
  type HeldStore,
  JSONL_FS,
  type Readings,
  agentSchema,
} from "dalbo-facts";
import type { MemoryLock, MemoryStore } from "dalbo-facts/shared-test";
import type { SaysOfItself, WriteHoldingStore, WriteUndoingStore } from "dalbo-store-interface";
import {
  holdsOpen,
  lockedInMemory,
  ownRowsOnly,
  type RowsInMemory,
  takesBack,
} from "dalbo-store-interface/shared-test";
import {
  type Combining,
  devParityStore,
  type LastStore,
  type ParityParts,
} from "dalbo-store-combined";

/** Two stores or three in memory, put together, and what goes wrong in each as a write goes by. */

export const ME = agentSchema.parse("agent-a");
export const TRIO: readonly HeldStore[] = ["sqlite", "evolu", JSONL_FS];

/** What's waited for at each step, and stops the write there where it rejects. */
export interface Steps {
  /** As the JSON store is asked to write, its lock had. */
  readonly atJson: () => Promise<void>;
  /** As Evolu is asked to write. */
  readonly atEvolu: () => Promise<void>;
  /** As SQLite's write, or its `exclusive`, opens. */
  readonly atSqlite: () => Promise<void>;
  /** In SQLite's write once the others have stored, before its COMMIT. */
  readonly afterOthers: () => Promise<void>;
  /** As the JSON store's write is taken back. */
  readonly undoing: () => Promise<void>;
  /** Whether SQLite's COMMIT fails. */
  readonly failingCommit: () => boolean;
  /** What Evolu would never take of a write. */
  readonly neverInEvolu: () => Error | null;
}

const goesOn = (): Promise<void> => Promise.resolve();
const ALL_WELL: Steps = {
  atJson: goesOn,
  atEvolu: goesOn,
  atSqlite: goesOn,
  afterOthers: goesOn,
  undoing: goesOn,
  failingCommit: () => false,
  neverInEvolu: () => null,
};

export interface Together {
  /** What it's made of. */
  readonly parts: ParityParts<DalboFacts>;
  readonly parity: FactStore<DalboFacts> &
    Readings<DalboFacts> &
    AskedById<DalboFacts> &
    SaysOfItself;
  /** Each asked alone, with nothing in its way. */
  readonly alone: Readonly<Record<HeldStore, FactStore<DalboFacts>>>;
  /** Those that hold a row, whatever it is. */
  readonly holding: () => readonly HeldStore[];
  /** The JSON store's. */
  readonly lock: MemoryLock;
}

type Sqlite = MemoryStore<DalboFacts> & WriteHoldingStore<DalboFacts>;
const sqliteAsked = (held: Sqlite, { atSqlite, afterOthers }: Steps): Sqlite => ({
  ...held,
  writeHeld: (facts, then) =>
    atSqlite().then(() => held.writeHeld(facts, () => then().then(afterOthers))),
  keepHeld: (rows, then) =>
    atSqlite().then(() => held.keepHeld(rows, () => then().then(afterOthers))),
  exclusive: (body) => atSqlite().then(() => held.exclusive(body)),
});

type Evolu = ReturnType<typeof ownRowsOnly>;
const evoluAsked = (own: Evolu, { atEvolu, neverInEvolu }: Steps): Evolu => ({
  ...own,
  neverTakes: neverInEvolu,
  write: (facts) => atEvolu().then(() => own.write(facts)),
  keep: (rows) => atEvolu().then(() => own.keep(rows)),
});

type Json = WriteUndoingStore<DalboFacts>;
const jsonAsked = (store: Json, { atJson }: Steps): Json => ({
  ...store,
  writeHeld: (facts, hold) => atJson().then(() => store.writeHeld(facts, hold)),
  keepHeld: (rows, hold) => atJson().then(() => store.keepHeld(rows, hold)),
});

/** Evolu's as the stores together are given it. */
export const lastOf = (store: LastStore<DalboFacts>["store"]): LastStore<DalboFacts> => ({
  store,
  copiedBy: "its-author",
});

const emptyRows = (): RowsInMemory => new Map();

/** `over`'s stores together, `steps` met on the way, and told what `told` says. */
export const togetherBy = (
  steps: Partial<Steps>,
  over: readonly HeldStore[],
  told: Combining<DalboFacts>,
): Together => {
  const each: Steps = { ...ALL_WELL, ...steps };
  const rows = { sqlite: emptyRows(), evolu: emptyRows(), [JSONL_FS]: emptyRows() };
  const sqlite = holdsOpen(rows.sqlite, ME, each.failingCommit);
  const evolu = ownRowsOnly(rows.evolu, ME);
  const { store: json, lock } = takesBack(rows[JSONL_FS], ME, each.undoing);
  const parts: ParityParts<DalboFacts> = {
    heldOpen: over.includes("sqlite") ? sqliteAsked(sqlite, each) : null,
    takenBack: over.includes(JSONL_FS) ? jsonAsked(json, each) : null,
    last: over.includes("evolu") ? lastOf(evoluAsked(evolu, each)) : null,
  };
  return {
    parts,
    parity: devParityStore(parts, told),
    alone: {
      sqlite: holdsOpen(rows.sqlite, ME, () => false),
      evolu,
      [JSONL_FS]: json,
    },
    holding: () => TRIO.filter((store) => rows[store].size > 0),
    lock,
  };
};

/** Put together as a test does it: said SQLite first, whatever one throws its own fault, and the folder's lock one that nobody else has. */
export const combining = (): Combining<DalboFacts> => ({
  order: TRIO,
  isNotTheStores: () => false,
  noting: null,
  locked: lockedInMemory(),
  stillCurrent: () => Promise.resolve(),
});

/** All three. */
export const trio = (steps: Partial<Steps>): Together => togetherBy(steps, TRIO, combining());
