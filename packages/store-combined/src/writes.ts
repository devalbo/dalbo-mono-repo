import {
  CommitFailed,
  type LockHold,
  ValueUnknown,
  LabelRefused,
  type FactId,
  type FactOf,
  type KeptOf,
  type FactSchemas,
  type FactStore,
  type Written,
  writtenOf,
  StoreWriteError,
  type HeldStore,
  heldStoreSchema,
} from "dalbo-facts";
import {
  isForEveryCommand,
  type UndoableWrite,
  type WriteHoldingStore,
  type WriteUndoingStore,
  LineUnreadableError,
  StoreUndoFailedError,
} from "dalbo-store-interface";
import { nameOf, type ParityParts } from "#src/parts.ts";

/**
 * A write through two or three stores at once (slice-003a3, Design 5 and chosen 1): in what order,
 * what a refusal undoes, and which stores hold the facts when one can't be undone.
 */

/** Whether what was thrown is no store's fault, as no config to read a setting from: said as it is, whoever met it. Given by whoever puts the stores together. */
export type IsNotTheStores = (thrown: Error) => boolean;

/**
 * Said as it is, whichever store found it: a word off the repo's list, a label its rules refuse, a
 * log's line gone bad, the store locked or not writable, or what's no store's.
 */
const saidAsItIs = (thrown: Error, isNotTheStores: IsNotTheStores): boolean =>
  thrown instanceof ValueUnknown ||
  thrown instanceof LabelRefused ||
  thrown instanceof LineUnreadableError ||
  isForEveryCommand(thrown) ||
  isNotTheStores(thrown);

/** For a write's `catch`: refused with what `said` makes of what was thrown. */
const refusedAs =
  (said: (thrown: Error) => Error) =>
  (error: Error): Promise<never> =>
    Promise.reject(said(error));

/** What the store whose write is taken back threw, as the stores' refusal: held by it only when its own undo failed. */
const firstRefusal = (store: HeldStore, thrown: Error, isNotTheStores: IsNotTheStores): Error =>
  saidAsItIs(thrown, isNotTheStores)
    ? thrown
    : new StoreWriteError(
        store,
        thrown,
        thrown instanceof StoreUndoFailedError ? [thrown.store] : [],
      );

/** Whose a throw is that no store has said for itself, and what's no store's. */
interface Blame {
  readonly store: HeldStore;
  readonly isNotTheStores: IsNotTheStores;
}

/**
 * What was thrown under the hold of the store held open, as the stores say it: a word off the repo's list as it is,
 * the writer's to put right, before any store was asked (slice-003a2a, V3); another store's refusal
 * as it is (the held write undone); anything else its own, held by those that had stored: at its
 * COMMIT, or at a step before it, the others have it, so copying completes it (slice-003a1,
 * implementation, chosen 3; slice-033d2).
 */
const heldError = (
  thrown: Error,
  storedIn: ReadonlySet<HeldStore>,
  { store, isNotTheStores }: Blame,
): Error => {
  if (saidAsItIs(thrown, isNotTheStores)) return thrown;
  // Asked first: a `CommitFailed` is a `StoreWriteError` too, and doesn't know who else holds them.
  if (thrown instanceof CommitFailed)
    return new StoreWriteError(store, thrown.cause, [...storedIn]);
  return thrown instanceof StoreWriteError
    ? thrown
    : new StoreWriteError(store, thrown, [...storedIn]);
};

/** A write or a keep, as each store takes it. */
interface Taking<S extends FactSchemas<S>> {
  /** What's given, to count what was held already. */
  readonly given: readonly (FactOf<S> | KeptOf<S>)[];
  readonly heldOpen: (store: WriteHoldingStore<S>, then: () => Promise<void>) => Promise<Written>;
  readonly takenBack: (store: WriteUndoingStore<S>, hold: LockHold) => Promise<UndoableWrite>;
  readonly last: (store: FactStore<S>) => Promise<Written>;
}

/** One store's write, and its name to say it by. */
interface Turn<W extends Written> {
  readonly name: HeldStore;
  readonly take: () => Promise<W>;
}
/** The write as the others take it, null for one there isn't. */
interface Others {
  readonly takenBack: Turn<UndoableWrite> | null;
  readonly last: Turn<Written> | null;
}
/** A write that's in, by the store that can take it back. */
type Undoable = Pick<UndoableWrite, "undo"> & Pick<Turn<UndoableWrite>, "name">;

/** The write taken back, if one was made: the stores left holding it, none unless that fails. */
const leftIn = async (first: Undoable | null): Promise<readonly HeldStore[]> => {
  if (first === null) return [];
  try {
    await first.undo();
    return [];
  } catch {
    return [first.name];
  }
};

/** The last store's refusal, the write before it taken back, and said to be held there where that fails. */
const lastRefused =
  (store: HeldStore, first: Undoable | null) =>
  (error: Error): Promise<never> =>
    leftIn(first).then((left) => refusedAs(() => new StoreWriteError(store, error, left))(error));

/**
 * The write that can be taken back, then the last store's, giving the ids either added. The last refusing
 * takes the first's back, under the same hold; that failing too leaves the first
 * holding them (slice-003a3, chosen 1).
 */
const othersTake = async (
  { takenBack, last }: Others,
  isNotTheStores: IsNotTheStores,
): Promise<readonly FactId[]> => {
  const first = await takenBack
    ?.take()
    .catch(refusedAs((error) => firstRefusal(takenBack.name, error, isNotTheStores)));
  const undoable =
    takenBack === null || first === undefined ? null : { name: takenBack.name, undo: first.undo };
  const second = await last?.take().catch(lastRefused(last.name, undoable));
  return [first, second].flatMap((written) => [...(written?.ids ?? [])]);
};

/** A write through every store: `stored` is told once the others have it. */
type Through<S extends FactSchemas<S>> = (
  taking: Taking<S>,
  stored: () => void,
) => Promise<Written>;

/**
 * A write through every store, in order (slice-003a3, chosen 1): the lock taken of the store whose write can be taken back, so
 * never after the held one's; the held store's write opened; the first's; the last's; the held store's COMMIT.
 * Its pages are written once its lock has been let go, by the store that keeps them (slice-033c, Design 13a).
 */
const takenBy =
  <S extends FactSchemas<S>>(
    { heldOpen, takenBack, last }: ParityParts<S>,
    isNotTheStores: IsNotTheStores,
  ): Through<S> =>
  (taking, stored) => {
    const through = async (first: Others["takenBack"]): Promise<Written> => {
      const others = async (): Promise<readonly FactId[]> => {
        const inLast =
          last === null ? null : { name: nameOf(last.store), take: () => taking.last(last.store) };
        const ids = await othersTake({ takenBack: first, last: inLast }, isNotTheStores);
        stored();
        return ids;
      };
      if (heldOpen !== null) {
        return taking.heldOpen(heldOpen, async () => {
          await others();
        });
      }
      const ids = await others();
      return writtenOf(taking.given, ids);
    };
    return takenBack === null
      ? through(null)
      : takenBack.locking((hold) =>
          through({ name: nameOf(takenBack), take: () => taking.takenBack(takenBack, hold) }),
        );
  };

/** A write and a keep of the stores together, each through every one of them by `taken`. */
const writingBy = <S extends FactSchemas<S>>(
  taken: (taking: Taking<S>) => Promise<Written>,
): Pick<FactStore<S>, "write" | "keep"> => ({
  write: (facts) =>
    taken({
      given: facts,
      heldOpen: (store, then) => store.writeHeld(facts, then),
      takenBack: (store, hold) => store.writeHeld(facts, hold),
      last: (store) => store.write(facts),
    }),
  keep: (rows) =>
    taken({
      given: rows,
      heldOpen: (store, then) => store.keepHeld(rows, then),
      takenBack: (store, hold) => store.keepHeld(rows, hold),
      last: (store) => store.keep(rows),
    }),
});

/** The stores but the one held open, in the order they're written. */
const othersOf = <S extends FactSchemas<S>>({
  takenBack,
  last,
}: ParityParts<S>): readonly HeldStore[] => [
  ...(takenBack === null ? [] : [nameOf(takenBack)]),
  ...(last === null ? [] : [nameOf(last.store)]),
];

/** The store that everything else happens inside: the one held open, or, with none, the first the others are. */
const outermostOf = <S extends FactSchemas<S>>(parts: ParityParts<S>): HeldStore => {
  const [first] = othersOf(parts);
  return parts.heldOpen === null ? heldStoreSchema.parse(first) : nameOf(parts.heldOpen);
};

/**
 * The writes of the stores together, and `exclusive`: what a command's write goes through. Whether
 * one in the running exclusive body reached the others is kept, for that body's COMMIT to say: one
 * body at a time, a command opening one store.
 */
export const writesOf = <S extends FactSchemas<S>>(
  parts: ParityParts<S>,
  isNotTheStores: IsNotTheStores,
): Pick<FactStore<S>, "write" | "keep" | "exclusive"> => {
  const { heldOpen, takenBack } = parts;
  const blame: Blame = { store: outermostOf(parts), isNotTheStores };
  const inBody = new Set<HeldStore>();
  const through = takenBy(parts, isNotTheStores);
  const taken = (taking: Taking<S>): Promise<Written> => {
    const storedIn = new Set<HeldStore>();
    const stored = (): void => {
      for (const other of othersOf(parts)) for (const seen of [storedIn, inBody]) seen.add(other);
    };
    return through(taking, stored).catch(refusedAs((error) => heldError(error, storedIn, blame)));
  };
  return {
    ...writingBy(taken),
    exclusive: (body) => {
      inBody.clear();
      const held = () => (heldOpen === null ? body() : heldOpen.exclusive(body));
      const ran = takenBack === null ? held() : takenBack.exclusive(held);
      return ran.catch(
        refusedAs((error) =>
          error instanceof CommitFailed ? heldError(error, inBody, blame) : error,
        ),
      );
    },
  };
};
