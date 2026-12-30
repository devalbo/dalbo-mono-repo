import { shownWords } from "dalbo-brands";
import type { HeldStore } from "dalbo-facts";
import { takesAnything } from "dalbo-store-interface";
import type { StoreToMigrate, StoreWords } from "#src/facts/layout/keeping.ts";

/** What each store of a fake folder is said by, as dalbo's own are (slice-062h, Design 3). */
const WORDS: Readonly<Record<HeldStore, StoreWords>> = {
  sqlite: { bringingUp: shownWords("sqlite's migrations"), was: "file" },
  evolu: { bringingUp: shownWords("evolu's databases"), was: "folder" },
  "jsonl-fs": { bringingUp: shownWords("the JSON store's logs"), was: "folder" },
};

type Keeping = StoreToMigrate["keeping"];

/** A fake store as a run goes over it: one that takes any row, and anybody may copy into, but where it's given otherwise. */
export const fakeStore = (
  store: HeldStore,
  keeping: Omit<Keeping, "cantTake">,
  rowsFound: StoreToMigrate["rowsFound"],
): StoreToMigrate => ({
  store,
  words: WORDS[store],
  copiedBy: "anybody",
  keeping: { ...takesAnything, ...keeping },
  rowsFound,
});
