import {
  type FactSchemas,
  type FactType,
  factTypeNameSchema,
  type FactStore,
  type HeldStore,
  JSONL_FS,
  type Readings,
  type StoredOf,
} from "dalbo-facts";
import { gapsIn, type ListedIn } from "#src/facts/parity/gaps.ts";
import { type Looked, looksOver } from "#src/facts/parity/looks.ts";
import { shortReadsOver } from "#src/facts/parity/shortReads.ts";
import { saysTogether } from "#src/facts/parity/says.ts";
import { type IsNotTheStores, type ParityParts, writesOf } from "#src/facts/parity/writes.ts";
import type { SaysOfItself } from "dalbo-store-interface";

/** One store's facts of a type, with its name. */
const listedIn = async <S extends FactSchemas<S>, T extends FactType<S>>(
  store: HeldStore,
  from: FactStore<S>,
  type: T,
): Promise<ListedIn<StoredOf<S, T>>> => {
  const rows = await from.list(type);
  return { store, rows };
};

/** What they say of themselves together, in `order`. */
const saysInOrder = <S extends FactSchemas<S>>(
  { sqlite, evolu, json }: ParityParts<S>,
  order: readonly HeldStore[],
): SaysOfItself => {
  const each = { sqlite, evolu, [JSONL_FS]: json };
  return saysTogether(order.map((name) => each[name]).filter((store) => store !== null));
};

/** What the stores together are told, beside the stores. */
export interface Combining {
  /** How they're said: the config's order. */
  readonly order: readonly HeldStore[];
  readonly isNotTheStores: IsNotTheStores;
}

/**
 * The store contract kept by calling each store that keeps it (devalbo, 2026-12-07: "for now, we
 * should have an implementation of the contract that calls each DB implementation of the
 * contract"; "store contract implementation should be called DevParityStore, since it contains
 * links into each"), over the two or three its config names (slice-003a3, Design 5). A write goes to
 * SQLite, held open while the JSON store writes and then the author's own Evolu database, and kept
 * once both have stored: either refusing undoes the rest, so nothing is written (slice-003a1,
 * Design 3). The one gap: SQLite's COMMIT failing after Evolu stored, thrown as a `StoreWriteError`
 * held by the others, which copying completes; so it's `completable`. Its lock is the JSON store's,
 * then SQLite's, always in that order (`parity/writes.ts`), and the COMMIT every command makes is
 * the end of `exclusive`, after the body. A list reads each store, Evolu as every author's database
 * together, as its own open gives it ("c, compare every author's evolu db"; slice-030), and gives
 * the first one's facts when they agree. When they differ it looks once more under `exclusive`, since
 * another command's write may have landed between two stores' lists, and throws `StoreParityError`
 * naming each gap still there (`parity/looks.ts`; slice-033). It closes them in the reverse of opening.
 * They're said in `order`.
 */
export const devParityStore = <S extends FactSchemas<S>>(
  parts: ParityParts<S>,
  { order, isNotTheStores }: Combining,
): FactStore<S> & Readings<S> & SaysOfItself => {
  const { sqlite, evolu, json } = parts;
  const { write, keep, exclusive } = writesOf(parts, isNotTheStores);
  const says = saysInOrder(parts, order);
  const look = async <T extends FactType<S>>(type: T): Promise<Looked<S, T>> => {
    const lists = await Promise.all([
      ...(sqlite === null ? [] : [listedIn("sqlite", sqlite, type)]),
      ...(evolu === null ? [] : [listedIn("evolu", evolu, type)]),
      ...(json === null ? [] : [listedIn(JSONL_FS, json, type)]),
    ]);
    const gaps = gapsIn(factTypeNameSchema.parse(type), lists);
    return { rows: lists.flatMap(({ rows }, at) => (at === 0 ? rows : [])), gaps };
  };
  const looks = looksOver<S>(look, exclusive, says.writesTo.stores);
  return {
    batches: "completable",
    ...says,
    write,
    keep,
    ...looks,
    ...shortReadsOver(parts, looks.exclusive, says.writesTo.stores),
    [Symbol.asyncDispose]: async () => {
      // Each closed, though another's close fails.
      await using closing = new AsyncDisposableStack();
      for (const store of [json, sqlite, evolu]) closing.use(store);
    },
  };
};
