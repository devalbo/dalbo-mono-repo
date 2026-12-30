import {
  CommitFailed,
  type LockHold,
  type Agent,
  type FactId,
  type FactOf,
  type KeptOf,
  type FactSchemas,
  type FactStore,
  type Written,
  withIds,
  writtenOf,
  type HeldStore,
  heldStoreSchema,
  type Locked,
} from "dalbo-facts";
import {
  type RowToTake,
  type UndoableWrite,
  type WriteHoldingStore,
  type WriteUndoingStore,
} from "dalbo-store-interface";
import { type Blame, heldError, type IsNotTheStores, refusedAs } from "#src/writing/blamed.ts";
import { finishingBy } from "#src/stopped/finishing.ts";
import { refuseNeverTaken } from "#src/stopped/neverTaken.ts";
import { notedBy, type Noting, type NotesWrites, UNNOTED } from "#src/stopped/noted.ts";
import type { UnderTheLock } from "#src/looks.ts";
import { type Others, othersTake } from "#src/writing/others.ts";
import { nameOf, type ParityParts } from "#src/parts.ts";

/**
 * A write through two or three stores at once (slice-003a3, Design 5 and chosen 1): in what order,
 * what a refusal undoes, and which stores hold the facts when one can't be undone.
 */

/** A write or a keep, as each store takes it. */
interface Taking<S extends FactSchemas<S>> {
  /** What's given, to count what was held already. */
  readonly given: readonly (FactOf<S> | KeptOf<S>)[];
  /** They by their ids, for the write's note. */
  readonly rows: () => Promise<readonly RowToTake<S>[]>;
  readonly heldOpen: (store: WriteHoldingStore<S>, then: () => Promise<void>) => Promise<Written>;
  readonly takenBack: (store: WriteUndoingStore<S>, hold: LockHold) => Promise<UndoableWrite>;
  readonly last: (store: FactStore<S>) => Promise<Written>;
}

/** Which of the others have a write by now: `add` is called once they all do. */
interface InOthers {
  readonly add: () => void;
  readonly has: () => boolean;
}

/** A write through every store. */
type Through<S extends FactSchemas<S>> = (
  taking: Taking<S>,
  inOthers: InOthers,
) => Promise<Written>;

/** How a write's made, beside its stores. */
interface WrittenBy<S extends FactSchemas<S>> {
  readonly isNotTheStores: IsNotTheStores;
  readonly locked: Pick<Locked, "locking">;
  readonly noted: NotesWrites<S>;
}

/**
 * A write through every store, in order (slice-003a3, chosen 1): the store folder's lock taken, so
 * never after the held one's; the held store's write opened; the first's; the last's; the held store's COMMIT.
 * Its pages are written once its lock has been let go, by the store that keeps them (slice-033c, Design 13a).
 */
const takenBy =
  <S extends FactSchemas<S>>(
    { heldOpen, takenBack, last }: ParityParts<S>,
    { isNotTheStores, locked: { locking }, noted }: WrittenBy<S>,
  ): Through<S> =>
  async (taking, inOthers) => {
    const rows = await taking.rows();
    await refuseNeverTaken([takenBack, last && last.store, heldOpen], rows);
    const through = async (first: Others["takenBack"]): Promise<Written> => {
      const others = async (): Promise<readonly FactId[]> => {
        const inLast = last && { name: nameOf(last.store), take: () => taking.last(last.store) };
        const ids = await othersTake({ takenBack: first, last: inLast }, isNotTheStores);
        inOthers.add();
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
    return locking((hold) => {
      const first = takenBack && {
        name: nameOf(takenBack),
        take: () => taking.takenBack(takenBack, hold),
      };
      return noted.write({ hold, rows, put: () => through(first), isInOthers: inOthers.has });
    });
  };

/** The two ways a row is written. */
type WritesOnly<S extends FactSchemas<S>> = Pick<FactStore<S>, "write" | "keep">;

/** A write and a keep of the stores together, each through every one of them by `taken`. */
const writingBy = <S extends FactSchemas<S>>(
  taken: (taking: Taking<S>) => Promise<Written>,
  by: Agent | null,
): WritesOnly<S> => ({
  write: (facts) =>
    taken({
      given: facts,
      rows: async () => {
        const known = await withIds(facts, by);
        return [...known].map(([id, fact]) => ({ id, author: by, fact }));
      },
      heldOpen: (store, then) => store.writeHeld(facts, then),
      takenBack: (store, hold) => store.writeHeld(facts, hold),
      last: (store) => store.write(facts),
    }),
  keep: (rows) =>
    taken({
      given: rows,
      rows: () => Promise.resolve(rows),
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

/** Their writes noted, for each of them; what the store held open has of a body is kept at its end. */
const notedOf = <S extends FactSchemas<S>>(
  parts: ParityParts<S>,
  { noting, isNotTheStores }: Told<S>,
): NotesWrites<S> => {
  if (noting === null) return UNNOTED;
  const { heldOpen } = parts;
  return notedBy(noting, {
    into: [...othersOf(parts), ...(heldOpen === null ? [] : [nameOf(heldOpen)])],
    keptAtTheEnd: heldOpen !== null,
    finish: finishingBy(parts, { noting, isNotTheStores }),
  });
};

/** Whose a refusal is, and who's told of each store that has a write before the one held open does. */
interface Refusing {
  readonly blame: Blame;
  readonly has: (store: HeldStore) => void;
}

/** A write through every store, its refusal said as the stores say it: held by those of `others` that had it. */
const refusedBy =
  <S extends FactSchemas<S>>(
    through: Through<S>,
    others: readonly HeldStore[],
    { blame, has }: Refusing,
  ) =>
  (taking: Taking<S>): Promise<Written> => {
    const storedIn = new Set<HeldStore>();
    const add = (): void => {
      for (const other of others) {
        storedIn.add(other);
        has(other);
      }
    };
    return through(taking, { add, has: () => storedIn.size > 0 }).catch(
      refusedAs((error) => heldError(error, storedIn, blame)),
    );
  };

/** What the writes are told, beside the stores and their lock. */
export interface Told<S extends FactSchemas<S>> {
  readonly isNotTheStores: IsNotTheStores;
  /** How each write's noted; null where none is. */
  readonly noting: Noting<S> | null;
}

/** What's done under the folder's lock and the held store's: a command's body, each stopped write finished first; and a look. */
const underTheLock = <S extends FactSchemas<S>>(
  { heldOpen }: ParityParts<S>,
  locked: Locked,
  noted: NotesWrites<S>,
): UnderTheLock<S> => {
  const held: FactStore<S>["exclusive"] = (body) => heldOpen?.exclusive(body) ?? body();
  return {
    looking: (body) => locked.exclusive(() => held(body)),
    exclusive: (body) =>
      locked.exclusive(() => locked.locking((hold) => noted.body(hold, () => held(body)))),
  };
};

/** Their writes, and what's done under their lock. */
export interface Writes<S extends FactSchemas<S>> extends UnderTheLock<S>, WritesOnly<S> {}

/**
 * The writes of the stores together under `locked`, the store folder's lock, and `exclusive`: what a command's write goes through. Whether
 * one in the running exclusive body reached the others is kept, for that body's COMMIT to say: one
 * body at a time, a command opening one store.
 */
export const writesOf = <S extends FactSchemas<S>>(
  parts: ParityParts<S>,
  { isNotTheStores, noting }: Told<S>,
  locked: Locked,
): Writes<S> => {
  const blame: Blame = { store: outermostOf(parts), isNotTheStores };
  const inBody = new Set<HeldStore>();
  const noted = notedOf(parts, { noting, isNotTheStores });
  const through = takenBy(parts, { isNotTheStores, locked, noted });
  const taken = refusedBy(through, othersOf(parts), {
    blame,
    has: (store) => {
      inBody.add(store);
    },
  });
  const { looking, exclusive } = underTheLock(parts, locked, noted);
  return {
    ...writingBy(taken, noting?.by ?? null),
    looking,
    exclusive: (body) => {
      inBody.clear();
      return exclusive(body).catch(
        refusedAs((error) =>
          error instanceof CommitFailed ? heldError(error, inBody, blame) : error,
        ),
      );
    },
  };
};
