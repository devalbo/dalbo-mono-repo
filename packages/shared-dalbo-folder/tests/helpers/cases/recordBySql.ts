import { existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { defaultBranded } from "dalbo-brands";
import { z } from "zod";
import { type FolderPath, placesIn } from "#src/node/places.ts";
import type { RawRow } from "#src/node/sqlite.ts";

/** The record as a person has it, by SQLite alone and nothing of the package's (slice-031h2, the cases marked P). */

const sqlSchema = defaultBranded("SqlTyped", z.string().min(1)).schema();
type Sql = z.input<typeof sqlSchema>;

/** What a line of SQL finds in the record, read by nothing of the package's. */
export const rowsOf = (home: FolderPath, sql: Sql): readonly RawRow[] => {
  const database = new DatabaseSync(placesIn(home).record, { readOnly: true });
  const rows = database.prepare(sqlSchema.parse(sql)).all();
  database.close();
  return rows.map((row) => ({ ...row }));
};

/** Whether somebody is in the middle of a change now. */
export const isHeld = (home: FolderPath): boolean => {
  const { record } = placesIn(home);
  if (!existsSync(record)) return false;
  const database = new DatabaseSync(record, { timeout: 0 });
  try {
    database.exec("begin immediate; rollback");
    return false;
  } catch {
    return true;
  } finally {
    database.close();
  }
};
/** What a person does to the record by hand, with SQLite's own rules on, or off. */
export const byHand = (home: FolderPath, sql: Sql, enableForeignKeyConstraints = true): void => {
  const database = new DatabaseSync(placesIn(home).record, { enableForeignKeyConstraints });
  try {
    database.exec(sqlSchema.parse(sql));
  } finally {
    database.close();
  }
};
