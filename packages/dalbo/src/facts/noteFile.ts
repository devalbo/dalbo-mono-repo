import { type ShownWords, shownWords } from "dalbo-brands";
import type { NoteName } from "dalbo-store-interface";

/** Where in a store's folder the note of a write under way is (slice-062g, Design 1), for whoever keeps it and whoever names it. */

export const UNFINISHED = "unfinished";
export const NOTE_ENDING = ".json";

/** A note's file, from the store's folder. */
export const noteFileOf = (name: NoteName): ShownWords =>
  shownWords(`${UNFINISHED}/${name}${NOTE_ENDING}`);
