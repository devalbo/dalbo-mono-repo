import {
  type Agent,
  type DalboFacts,
  FACTS,
  type HeldStore,
  JSONL_FS,
  type Locked,
  lockedOver,
  storeFolderSchema,
  type Written,
} from "dalbo-facts";
import {
  heldOver,
  type MemoryLock,
  memoryLock,
  memoryStore,
  type MemoryStore,
  steppedClock,
  timedBy,
  waitOf,
} from "dalbo-facts/shared-test";
import {
  ONE_DATABASE,
  type SaysOfItself,
  type SaysWhatItNeverTakes,
  saysOfOne,
  type UndoableWrite,
  type WriteHoldingStore,
  type WriteUndoingStore,
} from "dalbo-store-interface";

/**
 * Stores in memory that keep the interface, for whoever puts stores together (slice-062f): one that holds its write open, one whose write can
 * be taken back, and one that takes its author's rows alone and is written last. Each has a real store's name, since that's what it says of itself.
 */

/** The rows a store in memory has, which others opened on them share. */
export type RowsInMemory = Parameters<typeof memoryStore<DalboFacts>>[0]["rows"];

/** What a store says of itself, and what it never takes. */
type Said = SaysOfItself & SaysWhatItNeverTakes<DalboFacts>;

/** A store in memory, saying of itself what one alone does; it takes whatever it's given. */
const saidInMemory = <T>(store: HeldStore, inMemory: T): Said & T => ({
  ...inMemory,
  neverTakes: () => null,
  ...saysOfOne({ store, pages: store === JSONL_FS, failedWhere: () => ONE_DATABASE }),
});

/** Holds its write open while others are written, as SQLite does; `failing` is asked at each COMMIT. */
export const holdsOpen = (
  rows: RowsInMemory,
  author: Agent,
  failing: () => boolean,
): MemoryStore<DalboFacts> & WriteHoldingStore<DalboFacts> =>
  saidInMemory("sqlite", heldOver(memoryStore({ facts: FACTS, rows }, author, {}), rows, failing));

/** Takes its author's rows alone, as Evolu does. */
export const ownRowsOnly = (rows: RowsInMemory, author: Agent): MemoryStore<DalboFacts> & Said =>
  saidInMemory("evolu", memoryStore({ facts: FACTS, rows }, author, { ownRowsOnly: true }));

/** One whose write can be taken back, and its lock. */
interface TakesBack {
  readonly store: WriteUndoingStore<DalboFacts>;
  readonly lock: MemoryLock;
}

/** The folder whose lock it takes. */
export const TAKES_BACK_FOLDER = storeFolderSchema.parse("/stores/in-memory");

/** A folder's lock in memory, and what's done under it: for one that takes it itself, or for stores put together. */
export interface LockedInMemory extends Locked {
  readonly lock: MemoryLock;
}

/** One nobody else has, by the one rule for whatever takes its folder's lock itself. */
export const lockedInMemory = (): LockedInMemory => {
  const lock = memoryLock();
  const timing = timedBy(steppedClock(0));
  const by = { folder: TAKES_BACK_FOLDER, held: null, lock: lock.port, timing };
  return { lock, ...lockedOver({ ...by, lockWait: waitOf(40) }) };
};

/** Its write can be taken back once it's done, as the JSON store's can, under its folder's lock; `undoing` is waited for first, and stops the undo where it fails. */
export const takesBack = (
  rows: RowsInMemory,
  author: Agent,
  undoing: () => Promise<void>,
): TakesBack => {
  const inner = memoryStore({ facts: FACTS, rows }, author, {});
  const { lock, locking, exclusive } = lockedInMemory();
  const undoable = (written: Written): UndoableWrite => ({
    ...written,
    undo: async () => {
      await undoing();
      for (const id of written.ids) rows.delete(id);
    },
  });
  const store: WriteUndoingStore<DalboFacts> = {
    ...saidInMemory(JSONL_FS, inner),
    locking,
    exclusive,
    write: (facts) => locking(() => inner.write(facts)),
    keep: (kept) => locking(() => inner.keep(kept)),
    writeHeld: (facts) => inner.write(facts).then(undoable),
    keepHeld: (kept) => inner.keep(kept).then(undoable),
  };
  return { store, lock };
};
