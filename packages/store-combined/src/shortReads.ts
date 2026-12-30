import {
  addedSinceIn,
  type AddedSince,
  type AskedById,
  type FactId,
  type FactSchemas,
  type FactStore,
  type FactType,
  factTypeNameSchema,
  type HeldStore,
  type Readings,
  type ReadTogether,
  type RowsOf,
  type RowsRead,
  rowsReadFrom,
  type Since,
  type StoredOf,
} from "dalbo-facts";
import type { ParityGap } from "dalbo-store-interface";
import { everyRowIn, gapsIn } from "#src/gaps.ts";
import { refuseGaps, type Refusing } from "#src/looks.ts";
import type { Explained } from "#src/stopped/explained.ts";
import { ANYBODY, nameOf, type ParityParts } from "#src/parts.ts";

/**
 * How the combined store reads for a command's two calls (slice-033c, Design 11): by its first store, the others compared with that. A gap is
 * looked at again by its ids alone, in every store: with no lock, then, for what's still one, under it. One that a stopped write's note explains is given its rows (slice-062g). No store and no command knows of it.
 */

/** One of its stores, asked under the lock what's been added. */
interface Asked<S extends FactSchemas<S>> extends Pick<FactStore<S>, "list"> {
  readonly name: HeldStore;
  readonly copiedBy: ParityGap["copiedBy"];
  readonly addedSince: AddedSince<S>;
}

type One<S extends FactSchemas<S>> = Asked<S> & AskedById<S>;

/** The store the reads are, by its name in the gaps. */
interface FirstStore<S extends FactSchemas<S>> extends One<S>, Readings<S> {}

/** Its stores as its reads take them. */
interface StoresOf<S extends FactSchemas<S>> {
  readonly first: FirstStore<S>;
  readonly others: readonly One<S>[];
  readonly underTheLock: readonly One<S>[];
}

/** The last store as its reads take it, where there is one. */
const lastIn = <S extends FactSchemas<S>>(last: ParityParts<S>["last"]): readonly One<S>[] =>
  last === null
    ? []
    : [
        {
          name: nameOf(last.store),
          copiedBy: last.copiedBy,
          list: last.store.list,
          everyRowOf: last.store.everyRowOf,
          addedSince: addedSinceIn(last.store),
        },
      ];

/** Its stores in parity's order, the one held open first: the first, which its reads are, and the others. */
const storesOf = <S extends FactSchemas<S>>({
  heldOpen,
  takenBack,
  last,
}: ParityParts<S>): StoresOf<S> => {
  const lastOne = lastIn(last);
  const both: readonly FirstStore<S>[] = [
    ...(heldOpen === null ? [] : [{ ...heldOpen, name: nameOf(heldOpen), copiedBy: ANYBODY }]),
    ...(takenBack === null ? [] : [{ ...takenBack, name: nameOf(takenBack), copiedBy: ANYBODY }]),
  ];
  const [first, ...rest] = both;
  if (first === undefined) {
    // can't happen: parity is made of two stores or three, and one of them at most is last
    throw new Error("can't happen: the combined store with its last store alone");
  }
  return {
    first,
    others: [...rest, ...lastOne],
    // The last is left out where both the others are there: a write reaches them before it.
    underTheLock: both.length === 2 ? both : [...both, ...lastOne],
  };
};

/** Each store's rows of a kind, as `rowsOf` gives them, and how they differ. */
const compared = async <S extends FactSchemas<S>, T extends FactType<S>>(
  kind: T,
  stores: readonly One<S>[],
  rowsOf: (store: One<S>) => Promise<readonly StoredOf<S, T>[]>,
) => {
  const lists = await Promise.all(
    stores.map((store) =>
      rowsOf(store).then((rows) => ({ store: store.name, copiedBy: store.copiedBy, rows })),
    ),
  );
  const gaps: readonly ParityGap[] = gapsIn(factTypeNameSchema.parse(kind), lists);
  return { gaps, every: everyRowIn(lists.map(({ rows }) => rows)) };
};

const idsOf = (rows: readonly Pick<ParityGap, "id">[]): ReadonlySet<FactId> =>
  new Set(rows.map(({ id }) => id));

/** What a kind's gaps have come to, looked at by their ids: those still there, and the ids no store has any more, a write undone. */
interface CameTo<S extends FactSchemas<S>> {
  readonly kind: FactType<S>;
  readonly gaps: readonly ParityGap[];
  readonly gone: ReadonlySet<FactId>;
}

/** A kind's gaps, looked at again by their ids alone, in every store. */
const lookedAgain =
  <S extends FactSchemas<S>>(stores: readonly One<S>[]) =>
  async ({ kind, gaps: before, gone }: CameTo<S>): Promise<CameTo<S>> => {
    if (before.length === 0) return { kind, gaps: [], gone };
    const asked = idsOf(before);
    const { gaps, every } = await compared(kind, stores, (store) => store.everyRowOf(kind, asked));
    const there = idsOf(every);
    return { kind, gaps, gone: new Set([...gone, ...[...asked].filter((id) => !there.has(id))]) };
  };

/**
 * Its kinds as `read` has them, without what's gone, and with every row of the stopped writes that `notes` are of: of each kind asked for,
 * whether or not its own gap was met, so that no slice is given without its state (`one-moment`).
 */
const givenBy =
  <S extends FactSchemas<S>, T extends FactType<S>>(
    stores: readonly One<S>[],
    kinds: readonly T[],
    read: RowsRead<S, T>,
  ) =>
  (cameTo: readonly CameTo<S>[], notes: Explained["notes"]): Promise<RowsRead<S, T>> => {
    const gone = new Set(cameTo.flatMap((one) => [...one.gone]));
    return rowsReadFrom<S, T>(kinds, async (kind) => {
      const rows = read.list(kind).filter(({ id }) => !gone.has(id));
      const type = factTypeNameSchema.parse(kind);
      const noted = idsOf(notes.flatMap((note) => note.rows.filter((row) => row.type === type)));
      if (noted.size === 0) return rows;
      const { every } = await compared(kind, stores, (store) => store.everyRowOf(kind, noted));
      return everyRowIn([rows, every]);
    });
  };

/**
 * Its kinds read together: the first store's, the others compared with them. What differs is looked at again with no lock, and what's still a
 * gap once more under it, every kind under the one hold.
 */
const togetherOver =
  <S extends FactSchemas<S>>(
    { first, others }: Pick<StoresOf<S>, "first" | "others">,
    looking: FactStore<S>["exclusive"],
    { compared: every, explained }: Refusing,
  ): ReadTogether<S> =>
  async <T extends FactType<S>>(kinds: readonly T[]): Promise<RowsRead<S, T>> => {
    const stores = [first, ...others];
    const read = await first.readTogether(kinds);
    const again = lookedAgain(stores);
    const given = givenBy(stores, kinds, read);
    const second = await Promise.all(
      kinds.map(async (kind) => {
        const { gaps } = await compared(kind, stores, (store) =>
          store === first ? Promise.resolve(read.list(kind)) : store.list(kind),
        );
        return again({ kind, gaps, gone: new Set() });
      }),
    );
    const { unexplained, notes } = await explained.withNoLock(second.flatMap(({ gaps }) => gaps));
    if (unexplained.length === 0) return given(second, notes);
    return looking(async () => {
      const third = await Promise.all(second.map((one) => again(one)));
      const left = await explained.underTheLock(third.flatMap(({ gaps }) => gaps));
      await refuseGaps(left, every);
      return given(third, left.notes);
    });
  };

/** What's been added, asked of the stores that have to agree. Where one says `whole` and another `added`, the kind's read whole from each. */
const addedOver =
  <S extends FactSchemas<S>>(
    stores: readonly One<S>[],
    { compared: said, explained }: Refusing,
  ): AddedSince<S> =>
  async <T extends FactType<S>>(kind: T, known: ReadonlySet<FactId>): Promise<Since<S, T>> => {
    const each = await Promise.all(
      stores.map((store) => store.addedSince(kind, known).then((since) => ({ store, since }))),
    );
    const whole = each.some(({ since }) => since.is === "whole");
    const { gaps, every } = await compared(kind, stores, (store) => {
      const since = each.find((one) => one.store === store)?.since;
      return since === undefined || (whole && since.is === "added")
        ? store.list(kind)
        : Promise.resolve(since.rows);
    });
    const left = await explained.underTheLock(gaps);
    await refuseGaps(left, said);
    return { is: whole ? "whole" : "added", rows: every };
  };

/** Rows by their ids, from whichever store has them. Nothing's compared and no turn is waited for, so it may be asked under the lock too. */
const byIdOver =
  <S extends FactSchemas<S>>(stores: readonly One<S>[]): RowsOf<S> =>
  async (kind, ids) => {
    const lists = await Promise.all(stores.map((store) => store.everyRowOf(kind, ids)));
    return everyRowIn(lists);
  };

/** The combined store's readings, over its stores'; `looking`, what's looked at under its lock. */
export const shortReadsOver = <S extends FactSchemas<S>>(
  parts: ParityParts<S>,
  looking: FactStore<S>["exclusive"],
  refusing: Refusing,
): Omit<Readings<S>, "writeUnderWayEnds"> & AskedById<S> => {
  const { first, others, underTheLock } = storesOf(parts);
  return {
    readTogether: togetherOver({ first, others }, looking, refusing),
    addedSince: addedOver(underTheLock, refusing),
    everyRowOf: byIdOver([first, ...others]),
  };
};
