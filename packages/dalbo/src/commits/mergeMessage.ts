import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { FileText } from "../facts/basics/paths.ts";

/**
 * A merge's message, judged while a merge is in progress (slice-029, Design 2; devalbo: "Refuse any
 * merge body"): its subject alone, as any commit's (the `commit-msg` hook; commitlint's
 * `body-empty`). Git keeps a merge's `# Conflicts:` lines when it's committed without an editor
 * (`--no-edit`, its cleanup keeping `#` lines), and commitlint reads them as comments, so they passed
 * as no body at all: here every line after the subject counts, a `#` line among them. A cherry-pick's
 * and a revert's the same (cl-rp1's review, finding 1). Outside one the hook doesn't ask, since an edited message's `#` lines are git's help, stripped after it.
 */

/** Why a merge's message is refused, for the hook to print. */
export const mergeRefusalSchema = defaultBranded("MergeRefusal", z.string()).schema();
export type MergeRefusal = Inferred<typeof mergeRefusalSchema>;

/** The refusal of a merge's message that has lines after its subject; null for a subject alone. */
export const mergeBodyRefusal = (message: FileText): MergeRefusal | null => {
  const after = message
    .split("\n")
    .slice(1)
    .filter((line) => line.trim() !== "").length;
  return after === 0
    ? null
    : mergeRefusalSchema.parse(
        `a message committed in a merge, cherry-pick or revert is its subject alone, and ${after === 1 ? "1 line follows" : `${after} lines follow`} it (git keeps "#" lines when it's committed without an editor): commit it with -m "<subject>"`,
      );
};
