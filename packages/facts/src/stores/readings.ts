import type { FactId, FactSchemas, FactType, StoredOf } from "#src/schema.ts";
import type { FactStore } from "./store.ts";

/**
 * How a store is read with no lock and still at one moment, and asked under the lock for what's been added since (slice-033c, Designs 2 to
 * 4). Rows are only ever added, so two readings that found the same ids say what there was between them.
 */

/**
 * The rows of the kinds a command named, read already, **all of one moment:** a write's rows, of whatever kinds, are all here or none is.
 * No store is asked again. A kind it didn't name doesn't compile.
 */
export interface RowsRead<S extends FactSchemas<S>, T extends FactType<S>> {
  readonly list: <K extends T>(kind: K) => readonly StoredOf<S, K>[];
}

/** A store's part, with no lock: every row of these kinds, as they stood at one moment. */
export type ReadTogether<S extends FactSchemas<S>> = <T extends FactType<S>>(
  kinds: readonly T[],
) => Promise<RowsRead<S, T>>;

/** What a store has of a kind beside what was read of it. */
export type Since<S extends FactSchemas<S>, T extends FactType<S>> =
  | { readonly is: "added"; readonly rows: readonly StoredOf<S, T>[] }
  /** One that was read is gone, a write undone: every row there is, in place of what was read. */
  | { readonly is: "whole"; readonly rows: readonly StoredOf<S, T>[] };

/**
 * A store's part, asked under the lock: the rows of a kind whose ids aren't in `known`. By id and never by time, place or row number, so a
 * row imported with an old date is one, and a file compacted meanwhile changes nothing.
 */
export type AddedSince<S extends FactSchemas<S>> = <T extends FactType<S>>(
  kind: T,
  known: ReadonlySet<FactId>,
) => Promise<Since<S, T>>;

/**
 * A store's part: how a write under way is waited for. The first lock its writes take, had and let go, and no other, so a look never takes a
 * lock to write (slice-033c, Design 10; cl-ops1/923).
 */
export type WriteUnderWayEnds = () => Promise<void>;

/** What one kind of store does its own way, for a command's two calls. */
export interface Readings<S extends FactSchemas<S>> {
  readonly readTogether: ReadTogether<S>;
  readonly addedSince: AddedSince<S>;
  readonly writeUnderWayEnds: WriteUnderWayEnds;
}

/** Rows by their ids: every one the store has of each, whoever's. */
export type RowsOf<S extends FactSchemas<S>> = <T extends FactType<S>>(
  kind: T,
  ids: ReadonlySet<FactId>,
) => Promise<readonly StoredOf<S, T>[]>;

/** A store the combined one compares with its others: a gap's looked at again by id alone (slice-033c, Design 11). */
export interface AskedById<S extends FactSchemas<S>> {
  readonly everyRowOf: RowsOf<S>;
}

/** The rows, with no lock, before it's asked for: the rows, then the ids twice. A write that lands at every one of them is waited for. */
export const READINGS_BEFORE_THE_LOCK = 3;

/** What's held of each kind. */
type Held<S extends FactSchemas<S>, T extends FactType<S>> = {
  readonly [K in T]?: readonly StoredOf<S, K>[];
};

const readOf = <S extends FactSchemas<S>, T extends FactType<S>>(
  held: Held<S, T>,
): RowsRead<S, T> => ({
  list: (kind) => {
    const rows = held[kind];
    if (rows === undefined) {
      // can't happen: a kind that wasn't named doesn't compile
      throw new Error(`can't happen: ${kind} wasn't among the kinds read`);
    }
    return rows;
  },
});

/** Each of these kinds' rows as `listed` has them, all in one go: nothing else runs between two. */
export const rowsReadBy = <S extends FactSchemas<S>, T extends FactType<S>>(
  kinds: readonly T[],
  listed: <K extends T>(kind: K) => readonly StoredOf<S, K>[],
): RowsRead<S, T> => {
  const held: { -readonly [K in T]?: Held<S, T>[K] } = {};
  for (const kind of kinds) held[kind] = listed(kind);
  return readOf<S, T>(held);
};

/** The same, each asked for: every kind may be of a moment of its own. */
export const rowsReadFrom = async <S extends FactSchemas<S>, T extends FactType<S>>(
  kinds: readonly T[],
  listed: <K extends T>(kind: K) => Promise<readonly StoredOf<S, K>[]>,
): Promise<RowsRead<S, T>> => {
  const held: { -readonly [K in T]?: Held<S, T>[K] } = {};
  await Promise.all(
    kinds.map(async (kind) => {
      const rows = await listed(kind);
      held[kind] = rows;
    }),
  );
  return readOf<S, T>(held);
};

/** A store as one reading finds it, asked by kind: whole, its ids alone, or the rows of some. */
export interface Look<S extends FactSchemas<S>> extends Pick<FactStore<S>, "list"> {
  readonly idsOf: (kind: FactType<S>) => Promise<ReadonlySet<FactId>>;
  /** Those of these ids it has. */
  readonly rowsOf: RowsOf<S>;
}

/** `addedSince`, by one look. */
export const addedSinceIn =
  <S extends FactSchemas<S>>(look: Look<S>): AddedSince<S> =>
  async (kind, known) => {
    const ids = await look.idsOf(kind);
    if ([...known].some((id) => !ids.has(id))) {
      const whole = await look.list(kind);
      return { is: "whole", rows: whole };
    }
    const added = new Set([...ids].filter((id) => !known.has(id)));
    if (added.size === 0) return { is: "added", rows: [] };
    const rows = await look.rowsOf(kind, added);
    return { is: "added", rows };
  };

/** What was read, brought up to what's there now: a kind with nothing new keeps the very rows it had. */
export const broughtUp = <S extends FactSchemas<S>, T extends FactType<S>>(
  kinds: readonly T[],
  read: RowsRead<S, T>,
  addedSince: AddedSince<S>,
): Promise<RowsRead<S, T>> =>
  rowsReadFrom<S, T>(kinds, async (kind) => {
    const had = read.list(kind);
    const { is, rows } = await addedSince(kind, new Set(had.map(({ id }) => id)));
    if (is === "whole") return rows;
    return rows.length === 0 ? had : [...had, ...rows];
  });

/** How a store that has no transaction to read in is looked at. */
export interface LookedAt<S extends FactSchemas<S>> {
  /** With no lock, now. */
  readonly look: () => Promise<Look<S>>;
  /** Whether a write is half there now: asked between two looks, never at either end, as one under way is no fault. */
  readonly halfWritten: () => Promise<boolean>;
  /** With every writer held off, and a stopped write's rows put right. */
  readonly underTheLock: <R>(body: (look: Look<S>) => Promise<R>) => Promise<R>;
}

/** One more look at what was had, and whether it's all of one moment: nothing new, and no write half there. */
const lookedAgain = async <S extends FactSchemas<S>, T extends FactType<S>>(
  { look, halfWritten }: Pick<LookedAt<S>, "look" | "halfWritten">,
  kinds: readonly T[],
  had: RowsRead<S, T>,
) => {
  const half = await halfWritten();
  const again = await look();
  const now = await broughtUp(kinds, had, addedSinceIn(again));
  return { now, still: !half && kinds.every((kind) => now.list(kind) === had.list(kind)) };
};

/** How many looks there have been. */
type Looked = typeof READINGS_BEFORE_THE_LOCK | 1 | 2;

/** What was had, looked at again till nothing's new; or, not settled by the last look, what's new read under the lock. */
const settledFrom =
  <S extends FactSchemas<S>, T extends FactType<S>>(at: LookedAt<S>, kinds: readonly T[]) =>
  async (had: RowsRead<S, T>, looked: Looked): Promise<RowsRead<S, T>> => {
    if (looked === READINGS_BEFORE_THE_LOCK)
      return at.underTheLock((held) => broughtUp(kinds, had, addedSinceIn(held)));
    const { now, still } = await lookedAgain(at, kinds, had);
    return still ? now : settledFrom(at, kinds)(now, looked === 1 ? 2 : READINGS_BEFORE_THE_LOCK);
  };

/**
 * `readTogether` for a store that has no transaction to read in: the rows, then what's been added, till there's nothing: that's what there
 * was at the moment between the last two looks, since rows are only added.
 */
export const readTogetherOver =
  <S extends FactSchemas<S>>(at: LookedAt<S>): ReadTogether<S> =>
  async <T extends FactType<S>>(kinds: readonly T[]) => {
    const first = await at.look();
    const rows = await rowsReadFrom<S, T>(kinds, (kind) => first.list(kind));
    return settledFrom(at, kinds)(rows, 1);
  };
