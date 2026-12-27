import {
  LOOKS_TILL_ABANDONED,
  type SharedFolderNeeds,
  type TidiedSuite,
} from "#src/sharedDalboFolder.contract.ts";
import { tried } from "./changed.ts";
import { watching } from "./watching.ts";

/**
 * The bookkeeping by itself, for whoever can't get what they need (slice-031h2, Design 7): it looks till each that's there has
 * kept itself alive once since it began, or been ended for not doing it, and says whose workers are free again.
 */
export const abandonedTidied = (needs: SharedFolderNeeds): readonly TidiedSuite[] => {
  const watch = watching(needs, null);
  const tidied: TidiedSuite[] = [];
  for (;;) {
    const once = tried(needs, watch, (now) => ({ changes: {}, answer: now.tidied }));
    if (once.is === "done") {
      tidied.push(...once.answer);
      if (watch.looks() > 0 && (watch.allMoved() || watch.looks() >= LOOKS_TILL_ABANDONED)) {
        return tidied;
      }
    }
    watch.look();
  }
};
