import type { FactId, HeldStore, OldRow, Rewrite } from "dalbo-facts";
import type { Found } from "#src/facts/migrating/migrateKept.ts";
import {
  isOld,
  type RewriteMade,
  type Rewriter,
  rewriteOld,
} from "#src/facts/migrating/rewrite.ts";
import { migratedBy } from "#src/facts/migrating/stoppedBackup.ts";

/** What every store is to hold after `facts migrate`, worked out once from the rows of them all (slice-062h, Design 3): it reads and writes nothing. */

/** Rows as they were found in one store; or in what an older dalbo's stopped run left of it. */
export interface RowsOf {
  readonly store: HeldStore;
  readonly rows: readonly OldRow[];
}

/** What the stores are to hold, and what goes. */
export interface ToHold extends Pick<RewriteMade, "gone" | "ids" | "madeOf"> {
  readonly rows: readonly OldRow[];
}

const idsOf = (rows: readonly Pick<OldRow, "id">[]): ReadonlySet<FactId> =>
  new Set(rows.map(({ id }) => id));

/** A rewritten row as any row is. */
const asRow = ({ id, author, fact: { type, ...fields } }: Rewrite["written"][number]): OldRow => ({
  type,
  id,
  author,
  fields,
});

/** One row found again: the one an older dalbo wrote is gone by, since a migration may take its column out and leave it its id. */
const foundAgain = (found: Found, row: OldRow, store: HeldStore): Found => ({
  row: isOld(row) && !isOld(found.row) ? row : found.row,
  in: found.in.includes(store) ? found.in : [...found.in, store],
});

/** Every row of every store, each once by its id, and which had it. */
export const foundIn = (stores: readonly RowsOf[]): readonly Found[] => {
  const all = new Map<FactId, Found>();
  for (const { store, rows } of stores) {
    for (const row of rows) {
      const found = all.get(row.id);
      all.set(row.id, found === undefined ? { row, in: [store] } : foundAgain(found, row, store));
    }
  }
  return [...all.values()];
};

/**
 * What a run that goes on has found: what the one that stopped kept, as it was, with each row that it neither has nor makes, which was written to
 * one store since.
 */
export const foundSince = async (
  kept: readonly Found[],
  stores: readonly RowsOf[],
  by: Rewriter,
): Promise<readonly Found[]> => {
  const before = kept.map(({ row }) => row);
  const made = await rewriteOld(before, by);
  const known = new Set([...idsOf(before), ...idsOf(made.written)]);
  return [...kept, ...foundIn(stores).filter(({ row: { id } }) => !known.has(id))];
};

/**
 * All of them together, the old ones written anew. A row that has a `migrated` label already isn't labelled again, whoever ran that, as a label's id
 * has its runner in it; but one that a store has been given stays, or the others would lack it. `held` is what the stores have now.
 */
export const toHold = async (
  found: readonly Found[],
  held: ReadonlySet<FactId>,
  by: Rewriter,
): Promise<ToHold> => {
  const rows = found.map(({ row }) => row);
  const { gone, written, ids, madeOf } = await rewriteOld(rows, by);
  const have = idsOf(rows);
  const labelled = new Set(rows.map((row) => migratedBy(row)));
  const made = written
    .map((row) => asRow(row))
    .filter((row) => {
      const about = migratedBy(row);
      return !have.has(row.id) && (about === null || !labelled.has(about) || held.has(row.id));
    });
  const stays = idsOf(written.map(({ id }) => ({ id })));
  const goes = new Set(gone.filter((id) => !stays.has(id)));
  return {
    gone: [...goes],
    ids,
    madeOf,
    rows: [...rows.filter(({ id }) => !goes.has(id)), ...made],
  };
};

/**
 * Which of the rows to hold a store lacked, and others had, as they had them or written anew: not one that comes of a row it had in its old form, nor
 * what was made beside one as it was written anew.
 */
export const lackedOf = (
  store: HeldStore,
  found: readonly Found[],
  { rows, ids, madeOf }: Omit<ToHold, "gone">,
): readonly OldRow[] => {
  const own = idsOf(found.filter((each) => each.in.includes(store)).map(({ row }) => row));
  const others = new Set([...found.map(({ row }) => row.id), ...ids.values()]);
  const has = (id: FactId): boolean => {
    const from = madeOf.get(id);
    return own.has(id) || (from !== undefined && own.has(from));
  };
  return rows.filter((row) => {
    const about = migratedBy(row);
    return others.has(row.id) && !has(row.id) && (about === null || !has(about));
  });
};
