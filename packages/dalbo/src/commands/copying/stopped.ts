import type { HeldStore } from "dalbo-facts";
import type { CopyStoppedError } from "dalbo-store-interface";
import { type HasIt, writingOf } from "#src/commands/signed/writingOf.ts";
import type { Writing } from "#src/recording/trouble/storeFault.contract.ts";

/** `facts copy` stopped partway: which stores had theirs, as a report has it (slice-033d2, Design 2). */

/** What each store has of all there was to copy: one that was filled has it, but where it's still apart. */
export const writingOfCopy = ({
  soFar: { copied, filled, apart },
  refused: { store },
  had,
}: Pick<CopyStoppedError, "soFar" | "refused" | "had">): Writing | null => {
  const types = new Map(copied.map(({ row: { id, type } }) => [id, type]));
  const into: readonly HeldStore[] = copied.map(({ to }) => to);
  const has: HasIt = (each) => {
    if (each === store) return had;
    return filled.includes(each) && !apart.includes(each) ? "kept" : "not-kept";
  };
  return writingOf([...types.values()], into, has);
};
