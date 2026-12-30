import { counted, type ShownWords } from "dalbo-brands";
import { backup, DatabaseSync, type SQLInputValue } from "node:sqlite";
import { z } from "zod";
import type { Wait } from "#src/sharedDalboFolder.contract.ts";
import type { FolderPath } from "./places.ts";

/** The one file of this package that opens SQLite (slice-031h2, Design 7): the record, and each file that's held as a sign of life. */

/** Rows as SQLite gives them, for a schema to read. */
export type RawRow = ReturnType<ReturnType<DatabaseSync["prepare"]>["all"]>[number];
/** What a column here can be given: text and numbers, never bytes. */
export type RowValue = Exclude<SQLInputValue, NodeJS.ArrayBufferView>;
export interface Connection {
  readonly exec: (sql: ShownWords) => void;
  readonly run: (sql: ShownWords, values: readonly RowValue[]) => void;
  /** `values` go in place of its `?`s; none where it has none. */
  readonly all: (sql: ShownWords, values?: readonly RowValue[]) => readonly RawRow[];
  readonly close: () => void;
}

/** SQLite's number for busy is the low byte; the rest says which kind, as 261, while another recovers the log (slice-031h7). */
const BUSY = z.object({
  errcode: counted("SQLite's number for what's wrong", z.int()).refine((code) => code % 256 === 5),
});
/** Whether another has the lock that `work` needs; anything else that's wrong is thrown as it was. */
export const isBusy = (work: () => void): boolean => {
  try {
    work();
    return false;
  } catch (error) {
    if (BUSY.safeParse(error).success) return true;
    throw error;
  }
};

/** Never waited for by SQLite: the package's own loop waits, and keeps itself alive as it does (Design 2). */
const NEVER: Wait = 0;
/** A read may meet the moment a change is put in place. */
const A_MOMENT_MS: Wait = 5000;

interface Opening {
  readonly timeout: Wait;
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
    all: (sql, values) => database.prepare(sql).all(...(values ?? [])),
    close: () => {
      database.close();
    },
  };
};

/** SQLite says nothing between pages where there's one alone, so nobody could look before it's done. */
const PAGES = z.object({ page_count: counted("pages of a database", z.int()).min(2) });

/**
 * The database at `from` written over the file `onto`, a page at a time, whatever was in it (slice-031h6, Design 1). `onPage` is called
 * between pages, with `onto` locked from the first call on; where it throws, `onto` is as it was. It waits for ever for one that has `onto`.
 */
export const writtenOver = async (
  from: FolderPath,
  onto: FolderPath,
  onPage: () => void,
): Promise<void> => {
  const source = new DatabaseSync(from);
  try {
    PAGES.parse(source.prepare("pragma page_count").get());
    await backup(source, onto, { rate: 1, progress: onPage });
  } finally {
    source.close();
  }
};

export const openedToChange = (file: FolderPath): Connection => opened(file, { timeout: NEVER });
/** To see whether it's held now, waiting for nobody. */
export const openedToLook = (file: FolderPath): Connection =>
  opened(file, { timeout: NEVER, readOnly: true });
export const openedToRead = (file: FolderPath): Connection =>
  opened(file, { timeout: A_MOMENT_MS, readOnly: true });
