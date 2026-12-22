import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * How long dalbo waits for a lock, the store folder's and SQLite's alike (slice-033, Design 1). It's given to whatever
 * waits, and is never a default parameter (devalbo, 2026-12-22: "make the timing configurable with a default method
 * implementation of 10 seconds and use shorter version for real timing tests"; "not default parameter, mind you"): a
 * caller with none to give doesn't compile.
 */

/** A wait for a lock, in whole milliseconds; 0 is one try. */
export const lockWaitMsSchema = defaultBranded(
  "LockWaitMs",
  z.number().int().nonnegative(),
).schema();
export type LockWaitMs = Inferred<typeof lockWaitMsSchema>;

export interface LockWait {
  readonly ms: () => LockWaitMs;
}

/** The one dalbo runs with; a timing test gives a shorter one. */
export const TEN_SECONDS: LockWait = { ms: () => lockWaitMsSchema.parse(10_000) };

/** For the two whose wait is timed outside SQLite: the lock file (`holdLock`) and the migrations' list. */
export const NEVER: LockWaitMs = lockWaitMsSchema.parse(0);
