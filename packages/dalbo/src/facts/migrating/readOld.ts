import {
  factId,
  type FactSchema,
  factTypeNameSchema,
  filePathSchema,
  type HeldStore,
  type JsonRoot,
  type OldRow,
} from "dalbo-facts";
import { type KindsAsWritten, LineUnreadableError, type RowAsWritten } from "dalbo-store-interface";
import type { ReadsRows, RewritesRows } from "#src/facts/layout/keeping.ts";
import { OLD_FACTS, rowWhy } from "./rewrite.ts";

/** An older dalbo's rows, read as their writers had them. */

/** Kinds of fact by their names, as a store's tables are read by them. */
const kindsOf = (facts: object): KindsAsWritten =>
  new Map(
    Object.entries<FactSchema>({ ...facts }).map(([type, schema]) => [
      factTypeNameSchema.parse(type),
      schema,
    ]),
  );

/** This dalbo's kinds, an older dalbo's for the two it changed: `slikAnswers`, and `slikWritten` with `replacesSlikId`. */
const KINDS = kindsOf(OLD_FACTS);

/** `row`, checked as a row of its kind; one that isn't, thrown, naming it. */
const checkedRow = (row: OldRow): OldRow => {
  const why = rowWhy(row);
  if (why !== null) throw new Error(`${row.type} ${row.id} can't be migrated: ${why}`);
  return row;
};

/**
 * A row as its writer had it. A `slikWritten` whose `replacesSlikId` is null is this dalbo's, the column only left there, when its id is the one this dalbo makes of it without that field: so read without it, and left as it is.
 */
const asItsWriterHad = async (row: RowAsWritten): Promise<RowAsWritten> => {
  const { type, id, author, fields } = row;
  if (type !== "slikWritten" || fields["replacesSlikId"] !== null) return row;
  const { replacesSlikId: _column, ...current } = fields;
  const ours = await factId({ type, ...current }, author);
  return ours === id ? { ...row, fields: current } : row;
};

/**
 * Every row a store holds, read from its tables as they are, before it's brought up (slice-012c, R8: in place, behind the backup), for the rewrite; each
 * checked as a row of its kind, one that isn't thrown. Without its place, which a database has none of, as what's kept of a rewrite is the row alone.
 */
export const checkedRowsIn = async (store: ReadsRows): Promise<readonly OldRow[]> => {
  const rows = await store.rowsAsWritten(KINDS);
  return rows.map(({ at: _nowhere, ...row }) => checkedRow(row));
};

/** Which store's logs, and where. */
interface LinesAt {
  readonly store: HeldStore;
  readonly root: JsonRoot;
}

/** The first that can't be read, as its older kind had it or as this dalbo's, by its line; null, and they all can. */
export const lineUnreadable = (
  rows: readonly RowAsWritten[],
  at: LinesAt,
): LineUnreadableError | null => {
  for (const row of rows) {
    const why = rowWhy(row);
    if (why !== null && row.at !== null)
      return new LineUnreadableError(
        { store: at.store, root: filePathSchema.parse(at.root) },
        row.at,
        why,
      );
  }
  return null;
};

/** The same as `checkedRowsIn`, of a store kept in logs at `root`: one that's no row is thrown by its line, to be put back from git. */
export const checkedLinesIn = async (store: ReadsRows, at: LinesAt): Promise<readonly OldRow[]> => {
  const rows = await store.rowsAsWritten(KINDS);
  const refused = lineUnreadable(rows, at);
  return refused === null
    ? rows.map(({ at: _line, ...row }) => row)
    : Promise.reject<readonly OldRow[]>(refused);
};

/** A store whose tables never lose a column, as Evolu's, its rows read as their writers had them. */
export const withColumnsLeft = <Store extends RewritesRows>(store: Store): Store => ({
  ...store,
  rowsAsWritten: async (kinds) => {
    const rows = await store.rowsAsWritten(kinds);
    return Promise.all(rows.map((row) => asItsWriterHad(row)));
  },
});
