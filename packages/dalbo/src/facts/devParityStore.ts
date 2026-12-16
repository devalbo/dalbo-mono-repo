import { type FactSchemas, factTypeNameSchema } from "./schema.ts";
import { gapsIn, StoreParityError } from "./parity/gaps.ts";
import { type ParityParts, writesOf } from "./parity/writes.ts";
import type { FactStore } from "./store.ts";
import { JSONL_FS } from "./storeWhere.ts";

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
 * the end of `exclusive`, after the body. A list reads each store, and every author's Evolu database
 * ("c, compare every author's evolu db"), and gives the first one's facts when they agree, or throws
 * `StoreParityError` naming each gap. It closes them in the reverse of opening.
 */
export const devParityStore = <S extends FactSchemas<S>>(parts: ParityParts<S>): FactStore<S> => {
  const { sqlite, own, others, json } = parts;
  const evolus = own === null ? [] : [own, ...others];
  return {
    batches: "completable",
    ...writesOf(parts),
    list: async (type) => {
      const listed = async (stores: readonly FactStore<S>[]) =>
        (await Promise.all(stores.map((store) => store.list(type)))).flat();
      const lists = [
        ...(sqlite === null ? [] : [{ store: "sqlite" as const, rows: await listed([sqlite]) }]),
        ...(own === null ? [] : [{ store: "evolu" as const, rows: await listed(evolus) }]),
        ...(json === null ? [] : [{ store: JSONL_FS, rows: await listed([json]) }]),
      ];
      const gaps = gapsIn(factTypeNameSchema.parse(type), lists);
      if (gaps.length > 0) {
        throw new StoreParityError(gaps);
      }
      return lists.flatMap(({ rows }, at) => (at === 0 ? rows : []));
    },
    close: async () => {
      for (const store of evolus.toReversed()) {
        await store.close();
      }
      await sqlite?.close();
      await json?.close();
    },
  };
};
