import { shownWords } from "dalbo-brands";
import type { HeldStore } from "dalbo-facts";
import type { StoreWords } from "#src/facts/layout/keeping.ts";

/** What each store of a fake folder is said by, as dalbo's own are (slice-062h, Design 3). */
export const WORDS: Readonly<Record<HeldStore, StoreWords>> = {
  sqlite: { bringingUp: shownWords("sqlite's migrations"), was: "file" },
  evolu: { bringingUp: shownWords("evolu's databases"), was: "folder" },
  "jsonl-fs": { bringingUp: shownWords("the JSON store's logs"), was: "folder" },
};
