import { type ShownWords, shownWords } from "dalbo-brands";
import type { HeldStore } from "dalbo-facts";

/** Stores as a sentence names them: `sqlite`, `sqlite and evolu`, `sqlite, evolu and jsonl-fs`. */
export const storesSaid = (stores: readonly HeldStore[]): ShownWords =>
  shownWords(stores.join(", ").replace(/, (?=[^,]+$)/u, " and "));
