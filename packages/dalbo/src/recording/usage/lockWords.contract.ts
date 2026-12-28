import { orNone, tableRow, withUnit, wordOf } from "dalbo-brands";
import {
  commandNameSchema,
  durationMsSchema,
  measureValueSchema,
  heldLockSchema,
} from "dalbo-facts";

/** slice-033a's words, each with the data it means: what it prints. Its step sentences are its scenarios' own, `tests/helpers/across/lockSentences.ts`. */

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
