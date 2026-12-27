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

/** What one kind of store does its own way, for a command's two calls. */
export interface Readings<S extends FactSchemas<S>> {
  readonly readTogether: ReadTogether<S>;
  readonly addedSince: AddedSince<S>;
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
    if (rows === undefined) throw new Error(`can't happen: ${kind} wasn't among the kinds read`);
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
      held[kind] = await listed(kind);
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
    if ([...known].some((id) => !ids.has(id))) return { is: "whole", rows: await look.list(kind) };
    const added = new Set([...ids].filter((id) => !known.has(id)));
    return { is: "added", rows: added.size === 0 ? [] : await look.rowsOf(kind, added) };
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

/**
 * `readTogether` for a store that has no transaction to read in: the rows, then what's been added, till there's nothing: that's what there
 * was at the moment between the last two looks, since rows are only added. Not settled by the last, what's new is read under the lock.
 */
export const readTogetherOver =
  <S extends FactSchemas<S>>({ look, halfWritten, underTheLock }: LookedAt<S>): ReadTogether<S> =>
  async <T extends FactType<S>>(kinds: readonly T[]) => {
    const settled = async (
      had: RowsRead<S, T>,
      looked: typeof READINGS_BEFORE_THE_LOCK | 1 | 2,
    ): Promise<RowsRead<S, T>> => {
      if (looked === READINGS_BEFORE_THE_LOCK)
        return underTheLock((held) => broughtUp(kinds, had, addedSinceIn(held)));
      const half = await halfWritten();
      const now = await broughtUp(kinds, had, addedSinceIn(await look()));
      const same = kinds.every((kind) => now.list(kind) === had.list(kind));
      return same && !half ? now : settled(now, looked === 1 ? 2 : READINGS_BEFORE_THE_LOCK);
    };
    const first = await look();
    return settled(await rowsReadFrom<S, T>(kinds, (kind) => first.list(kind)), 1);
  };
