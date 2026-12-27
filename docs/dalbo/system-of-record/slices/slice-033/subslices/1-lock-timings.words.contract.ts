import { orNone, sentence, tableRow, withUnit, wordOf } from "dalbo-brands";
import { z } from "zod";
import {
  commandNameSchema,
  durationMsSchema,
  measureValueSchema,
  sliceIdSchema,
} from "../../facts/kinds/brands.ts";

/** slice-033a's words, each with the data it means: its step sentences, and what it prints. */

export const heldLockSchema = z.enum(["folder", "sqlite"]);

/** What `DALBO_TIMINGS=1` calls each. */
export const lockTimingSchema = z.enum([
  "folder lock wait",
  "folder lock held",
  "sqlite lock wait",
  "sqlite lock held",
]);

const count = wordOf(measureValueSchema);
const ms = withUnit(wordOf(durationMsSchema), "ms");
const command = commandNameSchema;
const lock = heldLockSchema;

/** A line of `usage --locks`; a hold nobody had is `-`. */
export const LOCKS_ROW = tableRow({
  command,
  lock,
  runs: count,
  refused: count,
  medianWait: ms,
  longestWait: ms,
  medianHold: orNone(ms, "-"),
  longestHold: orNone(ms, "-"),
});

export const LOCK_SENTENCES = {
  older: sentence("a store from before slice-033a holding {slice}", { slice: sliceIdSchema }),
  listed: sentence("it lists {command…} on the {lock} lock", { command, lock }),
  listedAlone: sentence("it lists {command…} on the {lock} lock alone", { command, lock }),
  notListed: sentence("it lists no lock for {command…}", { command }),
  refused: sentence(
    "{command…}'s {lock} line has {refused} refused, and a wait of at least {wait…}",
    { command, lock, refused: count, wait: ms },
  ),
  asBefore: sentence("{command…}'s {lock} line is as it was before", { command, lock }),
  noHold: sentence("{command…}'s {lock} line has no hold", { command, lock }),
  timed: sentence("the timings have {label}", { label: lockTimingSchema }),
  kept: sentence("the stores hold {command…}'s lock measures", { command }),
} as const;
