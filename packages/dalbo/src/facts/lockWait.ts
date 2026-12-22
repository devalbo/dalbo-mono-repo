import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { FactsTimed, LockTiming } from "../recording/usage/lockTimings.contract.ts";
import type { Clock } from "./json/lockHeld.ts";
import { type DurationMs, durationMsSchema } from "./kinds/brands.ts";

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

/** The time since `from` by `clock`, in whole ms rounded down: how every wait and hold is told (slice-033a). */
export const msSince = (clock: Pick<Clock, "now">, from: number): DurationMs =>
  durationMsSchema.parse(Math.floor(clock.now() - from));

/** What `factsOver` is given, as what times a lock: its clock and its times, together. */
export const timingOf = ({
  clock,
  lockTimes,
}: Pick<FactsTimed, "clock" | "lockTimes">): LockTiming => ({ clock, times: lockTimes });
