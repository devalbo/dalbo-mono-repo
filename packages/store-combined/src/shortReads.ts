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
  type RowsRead,
  rowsReadFrom,
  type Since,
  type StoredOf,
} from "dalbo-facts";
import type { ParityGap, StoreParityError } from "dalbo-store-interface";
import { gapsIn } from "#src/gaps.ts";
import { refuseGaps } from "#src/looks.ts";
import { ANYBODY, nameOf, type ParityParts } from "#src/parts.ts";

/**
 * How the combined store reads for a command's two calls (slice-033c, Design 11): by its first store, the others compared with that. A gap is
 * looked at again by its ids alone, in every store: with no lock, then, for what's still one, under it. No store and no command knows of it.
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

/** Its stores in parity's order, the one held open first: the first, which its reads are, and the others. */
const storesOf = <S extends FactSchemas<S>>({ heldOpen, takenBack, last }: ParityParts<S>) => {
  const lastOne: readonly One<S>[] =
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
  const [first = []] = lists.map(({ rows }) => rows);
  return { first, gaps, ids: new Set(lists.flatMap(({ rows }) => rows.map(({ id }) => id))) };
};

const idsOf = (gaps: readonly ParityGap[]): ReadonlySet<FactId> =>
  new Set(gaps.map(({ id }) => id));

/** What a kind's gaps came to: the ids no store has any more, a write undone; or gaps that are so, thrown. */
type GoneOf<S extends FactSchemas<S>> = (
  kind: FactType<S>,
  asked: ReadonlySet<FactId>,
) => Promise<ReadonlySet<FactId>>;

const goneIn = (ids: ReadonlySet<FactId>, there: ReadonlySet<FactId>): readonly FactId[] =>
  [...ids].filter((id) => !there.has(id));

const goneOver =
  <S extends FactSchemas<S>>(
    stores: readonly One<S>[],
    exclusive: FactStore<S>["exclusive"],
    every: StoreParityError["compared"],
  ): GoneOf<S> =>
  async (kind, asked) => {
    if (asked.size === 0) return new Set();
    const again = (ids: ReadonlySet<FactId>) =>
      compared(kind, stores, (store) => store.everyRowOf(kind, ids));
    const second = await again(asked);
    const left = idsOf(second.gaps);
    if (left.size === 0) return new Set(goneIn(asked, second.ids));
    const third = await exclusive(() => again(left));
    await refuseGaps(third.gaps, every);
    const agreed = new Set([...asked].filter((id) => !left.has(id)));
    return new Set([...goneIn(agreed, second.ids), ...goneIn(left, third.ids)]);
  };

/** Its kinds read together: the first store's, what no other has any more taken out. */
const togetherOver =
  <S extends FactSchemas<S>>(
    first: FirstStore<S>,
    others: readonly One<S>[],
    gone: GoneOf<S>,
  ): ReadTogether<S> =>
  async <T extends FactType<S>>(kinds: readonly T[]): Promise<RowsRead<S, T>> => {
    const read = await first.readTogether(kinds);
    return rowsReadFrom<S, T>(kinds, async (kind) => {
      const rows = read.list(kind);
      const lists = await Promise.all(
        others.map((store) =>
          store
            .list(kind)
            .then((listed) => ({ store: store.name, copiedBy: store.copiedBy, rows: listed })),
        ),
      );
      const gaps = gapsIn(factTypeNameSchema.parse(kind), [
        { store: first.name, copiedBy: first.copiedBy, rows },
        ...lists,
      ]);
      const undone = await gone(kind, idsOf(gaps));
      return undone.size === 0 ? rows : rows.filter(({ id }) => !undone.has(id));
    });
  };

/** What's been added, asked of the stores that have to agree. Where one says `whole` and another `added`, the kind's read whole from each. */
const addedOver =
  <S extends FactSchemas<S>>(
    stores: readonly One<S>[],
    every: StoreParityError["compared"],
  ): AddedSince<S> =>
  async <T extends FactType<S>>(kind: T, known: ReadonlySet<FactId>): Promise<Since<S, T>> => {
    const said = await Promise.all(
      stores.map((store) => store.addedSince(kind, known).then((since) => ({ store, since }))),
    );
    const whole = said.some(({ since }) => since.is === "whole");
    const { first, gaps } = await compared(kind, stores, (store) => {
      const since = said.find((one) => one.store === store)?.since;
      return since === undefined || (whole && since.is === "added")
        ? store.list(kind)
        : Promise.resolve(since.rows);
    });
    await refuseGaps(gaps, every);
    return { is: whole ? "whole" : "added", rows: first };
  };

/** The combined store's readings, over its stores'; `exclusive`, its own, and `every` store of it, as a difference is said. */
export const shortReadsOver = <S extends FactSchemas<S>>(
  parts: ParityParts<S>,
  exclusive: FactStore<S>["exclusive"],
  every: StoreParityError["compared"],
): Readings<S> => {
  const { first, others, underTheLock } = storesOf(parts);
  return {
    readTogether: togetherOver(first, others, goneOver([first, ...others], exclusive, every)),
    addedSince: addedOver(underTheLock, every),
    // Every write takes its lock before the held one's (`writes.ts`).
    writeUnderWayEnds: () => (parts.takenBack ?? first).writeUnderWayEnds(),
  };
};
