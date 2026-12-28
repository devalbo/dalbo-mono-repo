import { defaultBranded, freeText, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { fileTextSchema } from "#src/quick/quick.contract.ts";

/** What the moon that stands in writes down of itself, for `standInMoon.ts` to read (slices 047a and 047b). */

export type Line = z.input<typeof fileTextSchema>;
export const givenSchema = z.object({
  words: z.array(freeText("a word moon was given")),
  run: freeText("DALBO_TEST_RUN, as moon had it").nullable(),
});
/** A process's id, from the file it writes it in: an empty one is one it hasn't written yet. */
export const pidSchema = defaultBranded("StandInPid", z.coerce.number().int().positive()).schema();
export type Pid = Inferred<typeof pidSchema>;
export type Given = Inferred<typeof givenSchema>;

export const isThere = (pid: Pid): boolean => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
};
