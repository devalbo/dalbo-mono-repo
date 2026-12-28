import type { Inferred, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import { type HeldLock, heldLockSchema } from "#src/basics/lockTiming.ts";
import { pidSchema } from "#src/basics/processes.ts";
import { commandNameSchema, durationMsSchema, timestampSchema } from "#src/kinds/brands.ts";
import { agentSchema } from "#src/sliceSchema.ts";
import type { StoreFolder } from "#src/stores/storeWhere.ts";

/**
 * slice-033d1: one that's refused a lock says who had it (devalbo, 2026-12-27: "how hard would it be to assign blame to the lock holding dalbo?"). By cl-albo1, 2026-12-28, cut out of slice-033d's third version. In
 * `packages/facts/src/stores/`. **Nothing here is in a store, and it decides nothing:** a note that can't be written or read changes nothing a command does.
 */

/**
 * Who has a lock, in a small file beside it, `<the lock's file>.holder.json`: written once the lock is had, removed just before it's let go. SQLite's only where the folder's isn't held round it. **It's a note, and never the
 * lock.** It can't be in the lock's own file, which nobody else can read while it's held. **Never flushed:** it's for those there now, and a flush would be 5 ms in each hold. `clanker` is `DALBO_CLANKER`, null where it's unset.
 * The command's name alone, none of its words.
 */
export const holderSchema = z.strictObject({
  process: pidSchema,
  clanker: agentSchema.nullable(),
  command: commandNameSchema,
  since: timestampSchema,
});
export type Holder = Inferred<typeof holderSchema>;

/** A note that was found, and the lock it was beside: `folder` for one who waits for SQLite's and found none there, so it's never said for certain (cl-rp1/767, cl-rv1/809). */
export interface NoteFound {
  readonly beside: HeldLock;
  readonly holder: Holder;
}

/**
 * The notes, by a port. **`who` is null where nobody can be named:** no note, one that can't be read, or one whose process has gone. **For `sqlite`, where there's none beside its file, it's the folder's** (cl-rp1/764), but never
 * the asker's own, who may hold the folder's as it waits. None of the three ever throws.
 */
export interface HolderNotes {
  readonly had: (lock: HeldLock, holder: Holder) => Promise<void>;
  readonly letGo: (lock: HeldLock) => Promise<void>;
  readonly who: (lock: HeldLock) => Promise<NoteFound | null>;
}

/**
 * How often one that waits looks at the note, and how long SQLite is let wait at a time. So a hold shorter than this may go unseen, and what's said is "at least". **SQLite's own wait is the connection's and not the `BEGIN`'s,
 * so it's put back to the whole wait once the `BEGIN` is had or given up:** else the next statement gives up in 200 ms (cl-rv1/800, tried).
 */
export const LOOKS_EVERY_MS = durationMsSchema.parse(200);

/** One hold as a waiter saw it: whose, beside which lock its note was, and from the first look that had it to the last. Two holds by one process are two, by `since`. */
export const seenHoldingSchema = z.strictObject({
  beside: heldLockSchema,
  holder: holderSchema,
  seenForMs: durationMsSchema,
});
export type SeenHolding = Inferred<typeof seenHoldingSchema>;

/** Every hold that was seen in one wait, in order. **One long hold and many short ones are two different faults,** and the last alone would often blame the wrong one. */
export const waitSeenSchema = z.strictObject({
  lock: heldLockSchema,
  waitedMs: durationMsSchema,
  seen: z.array(seenHoldingSchema),
});
export type WaitSeen = Inferred<typeof waitSeenSchema>;

/**
 * Who had it, for `STORE_LOCKED`'s own words, and never nothing. **A time is what was seen, and a hold is always longer than that,** as it's looked at every 200 ms (cl-rv1/812).
 *
 * - one hold: "cl-rp1's `sliks tx`, for all of it", or "for at least 6.2 s"; its name alone, where only one look was had
 * - several, by one process: "cl-rp1's `sliks tx`, at least 3 times, none seen for more than 1.4 s"
 * - several, by more than one: "at least 7 dalbos, none seen for more than 1.4 s, the longest cl-rp1's `sliks tx`"
 * - one with no clanker: "a dalbo run by nobody named, its `usage`"
 * - found by the folder's note, waiting for SQLite's: "cl-rp1's `sliks tx`, by the folder's lock, or a dalbo that left no note". It mostly has both, and may only be waiting for SQLite's as well
 * - nobody seen: "a dalbo that left no note", as one from before this slice leaves none
 */
export type HeldBy = (wait: WaitSeen) => Inferred<typeof shownWordsSchema>;

/**
 * What each lock is given to say who has it, beside its clock and its times: a store folder's notes, and who this command is as it takes a lock, `since` read then. By cl-rv1, for the two halves: `LockTiming` has it as `naming`,
 * and `StoreLockedOf` has the `WaitSeen` as `wait`.
 */
export interface HolderNaming {
  readonly notesIn: (folder: StoreFolder) => HolderNotes;
  readonly me: () => Holder;
}
