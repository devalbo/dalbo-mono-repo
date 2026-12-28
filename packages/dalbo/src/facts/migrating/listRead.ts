import { defaultBranded, type Inferred } from "dalbo-brands";
import { type LockWaitMs, whyOf } from "dalbo-facts";
import { z } from "zod";
import { type SqliteWords, sqliteWordsSchema, type StoreSeen } from "#src/facts/layout/version.ts";
import { KEPT_CHANGING, problemIn } from "#src/recording/trouble/problems.ts";

/** A store's list of migrations as it's read: its file as it was looked at, and why it wasn't read, in SQLite's words and as a report has it (slice-033d, Design 3). */

/** A store's file as it was looked at, its inode, size and time: another, and it moved. */
export const fileStampSchema = defaultBranded("FileStamp", z.string().min(1)).schema();
export type FileStamp = Inferred<typeof fileStampSchema>;

/** A store's list, or why SQLite couldn't read its file: not a database, malformed, not let in. */
export type ListRead = Exclude<StoreSeen["sqlite"], "absent">;
type Unread = Extract<ListRead, { readonly unreadable: SqliteWords }>;

export const CHANGING: Unread = {
  unreadable: sqliteWordsSchema.parse("the files kept changing while they were read"),
  problem: KEPT_CHANGING,
};

/** What a try threw; SQLite may say nothing. */
export const metWith = (error: unknown): Unread => ({
  unreadable: sqliteWordsSchema.parse(whyOf(error) || "no words given"),
  problem: problemIn(error instanceof Error ? error : new Error("not an error")),
});

/** Why it wasn't read, once the wait for it is out. */
export const stillUnread = ({ unreadable, problem }: Unread, waitMs: LockWaitMs): ListRead => ({
  unreadable: sqliteWordsSchema.parse(`${unreadable}, still after ${String(waitMs)} ms`),
  problem,
});
