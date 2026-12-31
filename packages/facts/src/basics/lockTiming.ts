import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { LockHold, LockPort } from "#src/stores/lockHeld.ts";
import type { DurationMs } from "#src/kinds/brands.ts";
import type { HolderNaming, WaitSeen } from "#src/stores/holder.contract.ts";
import type { LockWait, LockWaitMs } from "#src/stores/lockWait.ts";
import type { StoreFolder } from "#src/stores/storeWhere.ts";
import type { Clock } from "./clock.ts";

/** What every lock is timed and refused by, the folder's, the pages' and SQLite's alike (slice-033 and 033a's contracts). */

/** Whose lock was held past its wait: `StoreLocked`'s `held`, so its message names the right one. */
export const heldLockSchema = z.enum(["folder", "sqlite", "pages"]);
export type HeldLock = Inferred<typeof heldLockSchema>;
/** One had by a file of its own in the store's folder: the folder's, and the pages' (slice-033c, Design 13a). */
export type FolderLock = Exclude<HeldLock, "sqlite">;

/** What `StoreLocked` says of itself, whichever lock it was. */
export interface StoreLockedOf {
  readonly folder: StoreFolder;
  readonly waitMs: LockWaitMs;
  readonly held: HeldLock;
  /** Who had it, as the wait saw it (slice-033d1). */
  readonly wait: WaitSeen;
}

/** Told each wait and each hold as it ends; asked for nothing, so whatever takes a lock can't be slowed by it. */
export interface LockTimes {
  /** A wait ended, the lock taken or refused, and who was seen to have it: 0 for one that was free, and nobody (slice-033d). */
  readonly waited: (wait: WaitSeen) => void;
  /** A hold let go, however its body ended. */
  readonly held: (lock: HeldLock, ms: DurationMs) => void;
  /** The lock not had within its wait, told after that wait, as `StoreLocked` is made: which lock is known, never guessed. */
  readonly refused: (lock: HeldLock) => void;
}

/** What a hold of the pages' lock goes on, by its parts (slice-033d3, Design 1): a closed list, and no words but these, so nothing of a message can get into a report by it. */
export const holdPartSchema = z.enum([
  "pages read",
  "pages looked up",
  "pages made",
  "pages written",
]);
export type HoldPart = Inferred<typeof holdPartSchema>;
/** `body`, timed as that part of the hold it's done in; what it gives or throws is passed on as it is. */
export type TimesPart = <R>(part: HoldPart, body: () => Promise<R>) => Promise<R>;

/** What times a lock and what's done under it, and says who has it: given together to whatever waits for one. The clock never goes back, so no time is below 0. */
export interface LockTiming {
  readonly clock: Clock;
  readonly times: LockTimes;
  readonly naming: HolderNaming;
  readonly part: TimesPart;
}

/** What a folder's lock is taken by: which folder's, through which port, what times it, and how long it's waited for. */
export interface TakingLock {
  readonly folder: StoreFolder;
  readonly lock: LockPort;
  readonly timing: LockTiming;
  readonly lockWait: LockWait;
}

/** `holdLock`, given a `LockTiming`: slice-033a's. */
export type HoldLockTimed = <R>(
  taking: TakingLock,
  body: (hold: LockHold) => Promise<R>,
) => Promise<R>;
