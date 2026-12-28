import { type LockWaitMs, whyOf } from "dalbo-facts";
import {
  KEPT_CHANGING,
  type Migration,
  problemIn,
  type StoreProblem,
  type StoreSaid,
  storeSaidSchema,
} from "dalbo-store-interface";

/** A store's list of migrations as it's read, and why it wasn't read, in SQLite's words and as a report has it (slice-033d, Design 3). */

/** Why SQLite couldn't read a store's file: not a database, malformed, not let in. */
export interface Unread {
  readonly unreadable: StoreSaid;
  readonly problem: StoreProblem;
}
/** A store's list, or why it wasn't read. */
export type ListRead =
  | Unread
  | { readonly unreadable?: undefined; readonly migrations: readonly Migration[] };

export const CHANGING: Unread = {
  unreadable: storeSaidSchema.parse("the files kept changing while they were read"),
  problem: KEPT_CHANGING,
};

/** What a try threw; SQLite may say nothing. */
export const metWith = (error: Error): Unread => ({
  unreadable: storeSaidSchema.parse(whyOf(error) || "no words given"),
  problem: problemIn(error),
});

/** Why it wasn't read, once the wait for it is out. */
export const stillUnread = ({ unreadable, problem }: Unread, waitMs: LockWaitMs): ListRead => ({
  unreadable: storeSaidSchema.parse(`${unreadable}, still after ${String(waitMs)} ms`),
  problem,
});
