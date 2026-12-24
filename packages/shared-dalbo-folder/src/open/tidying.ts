import { tidiedNow } from "#src/decide/tidiedNow.ts";
import {
  LOOKS_TILL_ABANDONED,
  type SharedFolderNeeds,
  type TidiedSuite,
} from "#src/sharedDalboFolder.contract.ts";
import { watching } from "./watching.ts";

/**
 * The bookkeeping by itself, for whoever can't get what they need (slice-031h2, Design 7): it looks till each that's there has
 * kept itself alive once since it began, or been ended for not doing it, and says whose workers are free again.
 */
export const abandonedTidied = (needs: SharedFolderNeeds): readonly TidiedSuite[] => {
  const watch = watching(needs, null);
  const tidied: TidiedSuite[] = [];
  for (;;) {
    const tried = needs.record.atOnce(({ running }) => {
      const there = new Set(needs.life.living().map(({ id }) => id));
      const now = tidiedNow(running, there, watch.ended);
      return { changes: { ended: now.ended }, answer: now.tidied };
    });
    if (tried.is === "done") {
      watch.said();
      tidied.push(...tried.answer);
      if (watch.looks() > 0 && (watch.allMoved() || watch.looks() >= LOOKS_TILL_ABANDONED)) {
        return tidied;
      }
    }
    watch.look();
  }
};
