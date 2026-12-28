import { sentence, withUnit, wordOf } from "dalbo-brands";
import {
  commandNameSchema,
  durationMsSchema,
  heldLockSchema,
  measureValueSchema,
  sliceIdSchema,
} from "dalbo-facts";
import { z } from "zod";

/** slice-033a's step sentences, each with the data it means. */

/** What `DALBO_TIMINGS=1` calls each. */
const lockTimingSchema = z.enum([
  "folder lock wait",
  "folder lock held",
  "sqlite lock wait",
  "sqlite lock held",
  "pages lock wait",
  "pages lock held",
]);

const count = wordOf(measureValueSchema);
const ms = withUnit(wordOf(durationMsSchema), "ms");
const command = commandNameSchema;
const lock = heldLockSchema;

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
};
