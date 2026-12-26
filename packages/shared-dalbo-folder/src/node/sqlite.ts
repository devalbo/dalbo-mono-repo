import type { ShownWords } from "dalbo-brands";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { z } from "zod";
import type { FolderPath } from "./places.ts";

/** The one file of this package that opens SQLite (slice-031h2, Design 7): the record, and each file that's held as a sign of life. */

/** Rows as SQLite gives them, for a schema to read. */
export type RawRow = ReturnType<ReturnType<DatabaseSync["prepare"]>["all"]>[number];
/** What a column here can be given: text and numbers, never bytes. */
export type RowValue = Exclude<SQLInputValue, NodeJS.ArrayBufferView>;
export interface Connection {
  readonly exec: (sql: ShownWords) => void;
  readonly run: (sql: ShownWords, values: readonly RowValue[]) => void;
  readonly all: (sql: ShownWords, values?: readonly RowValue[]) => readonly RawRow[];
  readonly close: () => void;
}

/** SQLite's code for busy is the low byte: the rest says which kind, as 261, another recovering the log (slice-031h1). */
const BUSY = z.object({ errcode: z.int().refine((code) => (code & 255) === 5) });
/** Whether another has the lock; anything else that's wrong isn't this. */
export const isBusy = (error: Parameters<typeof BUSY.safeParse>[0]) =>
  BUSY.safeParse(error).success;

/** Never waited for by SQLite: the package's own loop waits, and keeps itself alive as it does (Design 2). */
const NEVER = 0;
/** A read may meet the moment a change is put in place. */
const A_MOMENT_MS = 5000;

interface Opening {
  readonly timeout: typeof NEVER | typeof A_MOMENT_MS;
  readonly readOnly?: true;
}

const opened = (file: FolderPath, options: Opening): Connection => {
  const database = new DatabaseSync(file, options);
  return {
    exec: (sql) => {
      database.exec(sql);
    },
    run: (sql, values) => {
      database.prepare(sql).run(...values);
    },
    all: (sql, values = []) => database.prepare(sql).all(...values),
    close: () => {
      database.close();
    },
  };
};

export const openedToChange = (file: FolderPath): Connection => opened(file, { timeout: NEVER });
/** To see whether it's held now, waiting for nobody. */
export const openedToLook = (file: FolderPath): Connection =>
  opened(file, { timeout: NEVER, readOnly: true });
export const openedToRead = (file: FolderPath): Connection =>
  opened(file, { timeout: A_MOMENT_MS, readOnly: true });
