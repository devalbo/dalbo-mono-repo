import type { DurationMs } from "dalbo-facts";
import type { SqliteFile } from "dalbo-store-sqlite";
import { join } from "node:path";
import { type Helper, startedIn } from "dalbo-facts/shared-test";
import type { Migration } from "dalbo-store-interface";

/** A SQLite file held open, or written without pause, by another process. */

/** Where the two programs are. */
const PROGRAMS = join(import.meta.dirname, "../../shared-test/busy");

/** A migration as the two programs are given it. */
const asGiven = ({ name, hash }: Migration) => `${name}=${hash}`;

/**
 * A second process holding `file` open in WAL mode, its list written to the `-wal` and not
 * checkpointed, until it's released and has closed.
 */
export const holdingStore = (file: SqliteFile, list: readonly Migration[]): Promise<Helper> =>
  startedIn(PROGRAMS, "holdStore.ts", [file, ...list.map((each) => asGiven(each))]);

/** A second process writing beside `file`'s list without pause, opening and closing it each time. */
export const churningStore = (file: SqliteFile, list: readonly Migration[]): Promise<Helper> =>
  startedIn(PROGRAMS, "churnStore.ts", [file, ...list.map((each) => asGiven(each))]);

/** A second process that has begun a write on `file`, there or not, and lets go by itself after `ms`. */
export const beginningStore = (file: SqliteFile, ms: DurationMs): Promise<Helper> =>
  startedIn(PROGRAMS, "beginStore.ts", [file, String(ms)]);
