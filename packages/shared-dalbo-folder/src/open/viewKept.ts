import { shownWords } from "dalbo-brands";
import type { SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import { type OnceASecond, onceASecond } from "./onceASecond.ts";
import { LOOK_MS } from "./watching.ts";

/**
 * The view, written after a change (slice-031h2, Design 4), once a second at the most by all the processes there are: one that finds it
 * showing a change of this second leaves its own till the second ends, and writes nothing where another's has it by then.
 * One that can't be written is said, and stops nothing.
 */
export const viewKept = (needs: SharedFolderNeeds): OnceASecond =>
  onceASecond(
    () => {
      const last = needs.lastChange();
      if (needs.viewShows()?.number === last.number) return;
      try {
        needs.view(needs.record.running(), last);
      } catch (error) {
        needs.say.line(shownWords(`the view of ~/.dalbo can't be written: ${String(error)}`));
      }
    },
    () => {
      const shows = needs.viewShows();
      return shows !== null && Date.parse(needs.now()) - Date.parse(shows.at) < LOOK_MS;
    },
  );
