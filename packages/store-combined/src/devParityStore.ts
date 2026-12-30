import {
  type AskedById,
  type FactSchemas,
  type FactType,
  factTypeNameSchema,
  type FactStore,
  type HeldStore,
  type Locked,
  type Readings,
  type StoredOf,
} from "dalbo-facts";
import { everyRowIn, gapsIn, type ListedIn } from "#src/gaps.ts";
import { type Looked, looksOver } from "#src/looks.ts";
import { explainedBy } from "#src/stopped/explained.ts";
import { shortReadsOver } from "#src/shortReads.ts";
import { saysTogether } from "#src/says.ts";
import { ANYBODY, nameOf, type ParityParts } from "#src/parts.ts";
import { onceCurrent } from "#src/stillCurrent.ts";
import { type Told, writesOf } from "#src/writes.ts";
import type { SaysOfItself, StillCurrent } from "dalbo-store-interface";

/** One of them as it's listed: its name, and who may copy into it. */
interface Listed<S extends FactSchemas<S>> extends Omit<
  ListedIn<StoredOf<S, FactType<S>>>,
  "rows"
> {
  readonly from: FactStore<S> & SaysOfItself;
}

/** Each there is, in the order a gap is looked for in. */
const eachOf = <S extends FactSchemas<S>>({
  heldOpen,
  takenBack,
  last,
}: ParityParts<S>): readonly Listed<S>[] => [
  ...(heldOpen === null ? [] : [{ store: nameOf(heldOpen), copiedBy: ANYBODY, from: heldOpen }]),
  ...(last === null
    ? []
    : [{ store: nameOf(last.store), copiedBy: last.copiedBy, from: last.store }]),
  ...(takenBack === null ? [] : [{ store: nameOf(takenBack), copiedBy: ANYBODY, from: takenBack }]),
];

/** What they say of themselves together, in `order`. */
const saysInOrder = <S extends FactSchemas<S>>(
  parts: ParityParts<S>,
  order: readonly HeldStore[],
): SaysOfItself => {
  const each = eachOf(parts);
  return saysTogether(
    order.flatMap((name) => each.filter(({ store }) => store === name).map(({ from }) => from)),
    parts.heldOpen === null ? null : nameOf(parts.heldOpen),
  );
};

/** One look at them all: the first's rows, and how the others differ. */
const lookAt =
  <S extends FactSchemas<S>>(each: readonly Listed<S>[]) =>
  async <T extends FactType<S>>(type: T): Promise<Looked<S, T>> => {
    const lists = await Promise.all(
      each.map(({ from, ...of }) => from.list(type).then((rows) => ({ ...of, rows }))),
    );
    const gaps = gapsIn(factTypeNameSchema.parse(type), lists);
    return {
      rows: lists.flatMap(({ rows }, at) => (at === 0 ? rows : [])),
      gaps,
      every: everyRowIn(lists.map(({ rows }) => rows)),
    };
  };

/** For a lock taken only to know that it could be. */
const ended = (): Promise<void> => Promise.resolve();

/** What the stores together are told, beside the stores. */
export interface Combining<S extends FactSchemas<S>> extends Told<S> {
  /** How they're said: the config's order. */
  readonly order: readonly HeldStore[];
  /** The store folder's lock, for a set with no store that takes it itself: every write of any set takes it first (slice-062f, Design 2). */
  readonly locked: Locked;
  /** Asked once the lock is had, before a write or a look under it: whether the stores are still those that were opened (`stillCurrent.ts`). */
  readonly stillCurrent: StillCurrent;
}

/**
 * The store contract kept by calling each store that keeps it (devalbo, 2026-12-07: "for now, we
 * should have an implementation of the contract that calls each DB implementation of the
 * contract"; "store contract implementation should be called DevParityStore, since it contains
 * links into each"), over the two or three its config names (slice-003a3, Design 5). A write goes to
 * SQLite, held open while the JSON store writes and then the author's own Evolu database, and kept
 * once both have stored: either refusing undoes the rest, so nothing is written (slice-003a1,
 * Design 3). The one gap: SQLite's COMMIT failing after Evolu stored, thrown as a `StoreWriteError`
 * held by the others, which copying completes; so it's `completable`. Its lock is the store folder's,
 * then SQLite's, always in that order (`writes.ts`), and the COMMIT every command makes is
 * the end of `exclusive`, after the body. A list reads each store, Evolu as every author's database
 * together, as its own open gives it ("c, compare every author's evolu db"; slice-030), and gives
 * the first one's facts when they agree. When they differ it looks once more under `exclusive`, since
 * another command's write may have landed between two stores' lists, and throws `StoreParityError`
 * naming each gap still there (`looks.ts`; slice-033). It closes them in the reverse of opening.
 * They're said in `order`.
 */
export const devParityStore = <S extends FactSchemas<S>>(
  parts: ParityParts<S>,
  { order, isNotTheStores, noting, locked, stillCurrent }: Combining<S>,
): FactStore<S> & Readings<S> & AskedById<S> & SaysOfItself => {
  const outer = parts.takenBack ?? { ...locked, writeUnderWayEnds: () => locked.locking(ended) };
  const { hasMovedOn, ...current } = onceCurrent(outer, stillCurrent);
  const isNobodys = (thrown: Error) => hasMovedOn(thrown) || isNotTheStores(thrown);
  const told: Told<S> = { isNotTheStores: isNobodys, noting };
  const { write, keep, exclusive, looking } = writesOf(parts, told, current);
  const says = saysInOrder(parts, order);
  const refusing = { compared: says.writesTo.stores, explained: explainedBy(noting) };
  const looks = looksOver<S>(lookAt(eachOf(parts)), { exclusive, looking }, refusing);
  return {
    batches: "completable",
    ...says,
    write,
    keep,
    list: looks.list,
    exclusive: looks.exclusive,
    ...shortReadsOver(parts, looks.looking, refusing),
    writeUnderWayEnds: () => outer.writeUnderWayEnds(),
    [Symbol.asyncDispose]: async () => {
      // Each closed, though another's close fails.
      await using closing = new AsyncDisposableStack();
      for (const store of [parts.takenBack, parts.heldOpen, parts.last?.store]) closing.use(store);
    },
  };
};
