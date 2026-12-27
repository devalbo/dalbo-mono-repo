import { type ShownWords, shownWords } from "dalbo-brands";
import { type DalboFacts, measureValueSchema, type StoredOf } from "dalbo-facts";

/** What a test and another dalbo say to each other, in words, over Node's channel between two processes (slice-033c). */

export type Counts = ReturnType<typeof measureValueSchema.parse>;
type Slices = readonly StoredOf<DalboFacts, "sliceAdded">[];
export const countOf = (rows: Slices | readonly null[]): Counts =>
  measureValueSchema.parse(rows.length);
export const NONE: Counts = measureValueSchema.parse(0);
export const ONE: Counts = measureValueSchema.parse(1);

/**
 * `read` counts the slices as they are now, and `look` once a write under way has ended. `add` and `start` write by what they read, `start` ten
 * times over, each of two kinds in one write. `keep` keeps one with an old date, as an import does. `nothing-to-write` finds so before it asks for the lock.
 */
export type Told = "read" | "look" | "add" | "start" | "keep" | "nothing-to-write";
export const STARTED_AT_ONCE = 10;

/** Ready, once its store is open; begun, before what it was told is tried; then how that ended. */
export const READY = shownWords("ready");
export const BEGUN = shownWords("begun");
export const DONE = shownWords("done");
export const counted = (slices: Counts): ShownWords => shownWords(`counted ${String(slices)}`);
export const refused = (error: Error): ShownWords =>
  shownWords(`refused: ${error.constructor.name}`);
export const LOCKED = shownWords("refused: StoreLocked");
