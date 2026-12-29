import { counted, type Inferred } from "dalbo-brands";
import { durationMsSchema, pidSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-031i: where one dalbo command's time went, said by the command itself to the test that started it. By cl-albo1, 2026-12-28. In `packages/dalbo/src/recording/usage/`.
 *
 * It's written as the command ends, one line added to the file that `TIMES_FILE_NAMED_BY` names, in one write. That's read under `TEST_DALBO_STORE_DIR` alone, so no real run has it. A file that
 * can't be written changes nothing: neither what's printed nor how it exits.
 */
export const TIMES_FILE_NAMED_BY = "TEST_DALBO_TIMES_FILE";

/** A moment by the computer's clock, in whole ms since 1970: two processes compare theirs. */
export const clockMsSchema = counted("a moment in ms, by the computer's clock", z.int().positive());

/** What a step was, said where it's timed, so that a new label can't be missed. `neither` is told in no part, and is its own work. */
export const stepKindSchema = z.enum(["lock", "program", "store", "neither"]);
export type StepKind = Inferred<typeof stepKindSchema>;

/**
 * One command. **Its four parts are in no two at once,** and come to `endedAt` less `beganAt`: where two go at once, `waitingForLocksMs` has the time before `inProgramsMs`, that before `inStoresMs`,
 * and `ownWorkMs` is what's left. Starting and ending are outside these two moments, and are the test's to know.
 */
export const commandTimesSchema = z.strictObject({
  /** Its process, by which the test knows the line of the one it started: a dalbo that it started in turn writes to the same file, and its time is in this one's `inProgramsMs` already (cl-rv1/912). */
  pid: pidSchema,
  /** The first line of `bin/run/dalbo.ts`, or of another bin's own, once Node and our code are loaded: `bin/dalbo.ts` runs before that. */
  beganAt: clockMsSchema,
  /** Its last, as the line is written. */
  endedAt: clockMsSchema,
  waitingForLocksMs: durationMsSchema,
  inProgramsMs: durationMsSchema,
  inStoresMs: durationMsSchema,
  ownWorkMs: durationMsSchema,
  /**
   * Between the same two moments, a second cut (cl-rv1/909): how long the event loop had nothing to do, waiting for the folder's lock, a program or the relay; and how long the main thread had a core. What's
   * left is `wantedCoreMs`, mostly the computer's being busy, with any disk waited for the sync way in it. The three come to the whole, to within a ms, and it's 0 where the two clocks would make it less. The least it
   * wanted: a slow waking counts as nothing to do. A program waited for the sync way is taken off it, and so is a wait for SQLite's lock, which stops the thread: neither is in `nothingToDoMs` (cl-rp1/951).
   */
  nothingToDoMs: durationMsSchema,
  hadCoreMs: durationMsSchema,
  wantedCoreMs: durationMsSchema,
});
export type CommandTimes = Inferred<typeof commandTimesSchema>;
