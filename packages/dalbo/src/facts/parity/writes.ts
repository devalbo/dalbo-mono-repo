import {
  CommitFailed,
  type AskedById,
  type LockHold,
  type Look,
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
  JSONL_FS,
} from "dalbo-facts";
import {
  isForEveryCommand,
  type SaysOfItself,
  type UndoableWrite,
  type WriteHoldingStore,
  type WriteUndoingStore,
  LineUnreadableError,
  StoreUndoFailedError,
} from "dalbo-store-interface";

/**
 * A write through two or three stores at once (slice-003a3, Design 5 and chosen 1): in what order,
 * what a refusal undoes, and which stores hold the facts when one can't be undone.
 */

/**
 * The stores `DevParityStore` holds, the two or three its config's `parity` entry names
 * (slice-003a3, Design 5), null for one it doesn't: SQLite; Evolu, as its own open gives it, written
 * to the author's own database (slice-030); the JSON store.
 */
export interface ParityParts<S extends FactSchemas<S>> {
  /** SQLite, which holds its write open while the others write (`writeHeld`). */
  readonly sqlite: WriteHoldingStore<S> | null;
  readonly evolu: (FactStore<S> & Look<S> & AskedById<S> & SaysOfItself) | null;
  /** The JSON store, whose lock every write takes first (slice-003a3, chosen 1). */
  readonly json: WriteUndoingStore<S> | null;
}

/** Whether what was thrown is no store's fault, as no config to read a setting from: said as it is, whoever met it. Given by whoever puts the stores together. */
export type IsNotTheStores = (thrown: Error) => boolean;

const EVOLU: HeldStore = "evolu";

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

/** What the JSON store threw, as the stores' refusal: held by it only when its own undo failed. */
const jsonRefusal = (thrown: Error, isNotTheStores: IsNotTheStores): Error =>
  saidAsItIs(thrown, isNotTheStores)
    ? thrown
    : new StoreWriteError(
        JSONL_FS,
        thrown,
        thrown instanceof StoreUndoFailedError ? [thrown.store] : [],
      );

/**
 * What was thrown under SQLite's hold, as the stores say it: a word off the repo's list as it is,
 * the writer's to put right, before any store was asked (slice-003a2a, V3); another store's refusal
 * as it is (SQLite's write undone); anything else SQLite's, held by those that had stored: at its
 * COMMIT, or at a step before it, the others have it, so copying completes it (slice-003a1,
 * implementation, chosen 3; slice-033d2).
 */
const heldError = (
  thrown: Error,
  storedIn: ReadonlySet<HeldStore>,
  isNotTheStores: IsNotTheStores,
): Error => {
  if (saidAsItIs(thrown, isNotTheStores)) return thrown;
  // Asked first: a `CommitFailed` is a `StoreWriteError` too, and doesn't know who else holds them.
  if (thrown instanceof CommitFailed)
    return new StoreWriteError("sqlite", thrown.cause, [...storedIn]);
  return thrown instanceof StoreWriteError
    ? thrown
    : new StoreWriteError("sqlite", thrown, [...storedIn]);
};

/** A write or a keep, as each store takes it. */
interface Taking<S extends FactSchemas<S>> {
  /** What's given, to count what was held already. */
  readonly given: readonly (FactOf<S> | KeptOf<S>)[];
  readonly sqlite: (store: WriteHoldingStore<S>, then: () => Promise<void>) => Promise<Written>;
  readonly json: (store: WriteUndoingStore<S>, hold: LockHold) => Promise<UndoableWrite>;
  readonly evolu: (store: FactStore<S>) => Promise<Written>;
}

/** The JSON store's write undone, if it made one: the stores left holding it, none unless that fails. */
const leftIn = async (inJson: UndoableWrite | undefined): Promise<readonly HeldStore[]> => {
  try {
    await inJson?.undo();
    return [];
  } catch {
    return [JSONL_FS];
  }
};

/** Evolu's refusal, the JSON store's write undone, and said to be held by it where that fails. */
const evoluRefused =
  (inJson: UndoableWrite | undefined) =>
  (error: Error): Promise<never> =>
    leftIn(inJson).then((left) =>
      refusedAs(() => new StoreWriteError("evolu", error, left))(error),
    );

/** The write as the others take it, null for one there isn't. */
interface Others {
  readonly json: (() => Promise<UndoableWrite>) | null;
  readonly evolu: (() => Promise<Written>) | null;
}

/**
 * The JSON store's write, then the author's Evolu's, giving the ids either added. Evolu refusing
 * undoes the JSON store's, under the same hold; that undo failing too leaves the JSON store
 * holding them (slice-003a3, chosen 1).
 */
const othersTake = async (
  { json, evolu }: Others,
  isNotTheStores: IsNotTheStores,
): Promise<readonly FactId[]> => {
  const inJson = await json?.().catch(refusedAs((error) => jsonRefusal(error, isNotTheStores)));
  const inEvolu = await evolu?.().catch(evoluRefused(inJson));
  return [inJson, inEvolu].flatMap((written) => [...(written?.ids ?? [])]);
};

/** A write through every store: `stored` is told once the others have it. */
type Through<S extends FactSchemas<S>> = (
  taking: Taking<S>,
  stored: () => void,
) => Promise<Written>;

/**
 * A write through every store, in order (slice-003a3, chosen 1): the JSON store's lock taken, so
 * never after SQLite's; SQLite's write opened and held; the JSON store's; Evolu's; SQLite's COMMIT.
 * Its pages are written once its lock has been let go, by the JSON store itself (slice-033c, Design 13a).
 */
const takenBy =
  <S extends FactSchemas<S>>(
    { sqlite, evolu, json }: ParityParts<S>,
    isNotTheStores: IsNotTheStores,
  ): Through<S> =>
  (taking, stored) => {
    const through = async (inJson: Others["json"]): Promise<Written> => {
      const others = async (): Promise<readonly FactId[]> => {
        const inEvolu = evolu === null ? null : () => taking.evolu(evolu);
        const ids = await othersTake({ json: inJson, evolu: inEvolu }, isNotTheStores);
        stored();
        return ids;
      };
      if (sqlite !== null) {
        return taking.sqlite(sqlite, async () => {
          await others();
        });
      }
      const ids = await others();
      return writtenOf(taking.given, ids);
    };
    return json === null
      ? through(null)
      : json.locking((hold) => through(() => taking.json(json, hold)));
  };

/** A write and a keep of the stores together, each through every one of them by `taken`. */
const writingBy = <S extends FactSchemas<S>>(
  taken: (taking: Taking<S>) => Promise<Written>,
): Pick<FactStore<S>, "write" | "keep"> => ({
  write: (facts) =>
    taken({
      given: facts,
      sqlite: (store, then) => store.writeHeld(facts, then),
      json: (store, hold) => store.writeHeld(facts, hold),
      evolu: (store) => store.write(facts),
    }),
  keep: (rows) =>
    taken({
      given: rows,
      sqlite: (store, then) => store.keepHeld(rows, then),
      json: (store, hold) => store.keepHeld(rows, hold),
      evolu: (store) => store.keep(rows),
    }),
});

/** The stores but SQLite, in the order they're written. */
const othersOf = <S extends FactSchemas<S>>({
  evolu,
  json,
}: ParityParts<S>): readonly HeldStore[] => [
  ...(json === null ? [] : [JSONL_FS]),
  ...(evolu === null ? [] : [EVOLU]),
];

/**
 * The writes of the stores together, and `exclusive`: what a command's write goes through. Whether
 * one in the running exclusive body reached the others is kept, for that body's COMMIT to say: one
 * body at a time, a command opening one store.
 */
export const writesOf = <S extends FactSchemas<S>>(
  parts: ParityParts<S>,
  isNotTheStores: IsNotTheStores,
): Pick<FactStore<S>, "write" | "keep" | "exclusive"> => {
  const { sqlite, json } = parts;
  const inBody = new Set<HeldStore>();
  const through = takenBy(parts, isNotTheStores);
  const taken = (taking: Taking<S>): Promise<Written> => {
    const storedIn = new Set<HeldStore>();
    const stored = (): void => {
      for (const other of othersOf(parts)) for (const seen of [storedIn, inBody]) seen.add(other);
    };
    return through(taking, stored).catch(
      refusedAs((error) => heldError(error, storedIn, isNotTheStores)),
    );
  };
  return {
    ...writingBy(taken),
    exclusive: (body) => {
      inBody.clear();
      const inSqlite = () => (sqlite === null ? body() : sqlite.exclusive(body));
      const ran = json === null ? inSqlite() : json.exclusive(inSqlite);
      return ran.catch(
        refusedAs((error) =>
          error instanceof CommitFailed ? heldError(error, inBody, isNotTheStores) : error,
        ),
      );
    },
  };
};
