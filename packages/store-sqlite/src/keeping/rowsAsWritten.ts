import {
  agentSchema,
  factIdSchema,
  type FactSchema,
  type FactTypeName,
  fieldKindsOf,
  type OldRow,
} from "dalbo-facts";
import type { KindsAsWritten, RowAsWritten } from "dalbo-store-interface";
import { z } from "zod";
import type { SqliteWaiting } from "#src/given.ts";
import { lockedWhenBusy, openedSqlite, type SqliteConnection } from "#src/sqliteFile.ts";
import type { SqliteFile } from "#src/sqliteStore.ts";
import { columnNameOf, tableNameOf } from "#src/tables/sqliteTables.ts";

/**
 * Every row a SQLite store holds of the kinds asked for, read from its tables as they are, before its
 * migrations run (slice-012c, R8). Each table is read as its kind's, a column by its field's name, a
 * boolean as one; a table of no kind asked for, drizzle's own, is left. No row is checked: whoever
 * asks checks each by its own kinds.
 */

const headSchema = z.looseObject({ id: factIdSchema, author: agentSchema.nullable() });

/** One table's row made a fact's, by its kind. */
type RowRead = (columns: OldRow["fields"]) => RowAsWritten;

const rowReadAs = (type: FactTypeName, schema: FactSchema): RowRead => {
  const byColumn = new Map(
    [...fieldKindsOf(schema)].map(([name, field]) => [String(columnNameOf(name)), { name, field }]),
  );
  return (columns) => {
    const { id, author } = headSchema.parse(columns);
    const fields: OldRow["fields"] = Object.fromEntries(
      Object.entries(columns).flatMap(([column, value]) => {
        const found = byColumn.get(column);
        if (found === undefined) return [];
        const isYesOrNo = found.field.type === "boolean" && value !== null;
        return [[found.name, isYesOrNo ? value === 1 : value]];
      }),
    );
    return { type, id, author, fields, at: null };
  };
};

const rowsOf = (db: SqliteConnection, kinds: KindsAsWritten): readonly RowAsWritten[] => {
  const readBy = new Map(
    [...kinds].map(([type, schema]) => [String(tableNameOf(type)), rowReadAs(type, schema)]),
  );
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all();
  return tables.flatMap(({ name }) => {
    const read = readBy.get(String(name));
    if (read === undefined) return [];
    const rows = db.prepare(`SELECT * FROM "${String(name)}"`).all();
    return rows.map((row) => read(row));
  });
};

export const sqliteRowsAsWritten = (
  file: SqliteFile,
  kinds: KindsAsWritten,
  { lockWait, timing }: SqliteWaiting,
): readonly RowAsWritten[] => {
  const waitMs = lockWait.ms();
  using db = openedSqlite(file, { waitMs, readOnly: true });
  return lockedWhenBusy({ file, waitMs, timing }, () => rowsOf(db, kinds));
};
