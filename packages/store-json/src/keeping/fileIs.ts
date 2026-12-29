import { JSON_STORE_FILES } from "dalbo-facts";
import type { KeepsPages } from "dalbo-store-interface";
import { LOG_ENDING } from "#src/jsonFiles.ts";
import { HALF_WRITTEN } from "#src/fileOps.ts";

/**
 * What a file under the root is to the store, by its name alone (slice-062c, Design 6): under `store/`, a log, or else a file it works by, as its
 * journal, its stale list or what a write left to be put on pages; anywhere, a page half written.
 */
export const jsonFileIs: KeepsPages["fileIs"] = (path) => {
  const isUnderStore = path.startsWith(`${JSON_STORE_FILES.store}/`);
  if (isUnderStore && path.endsWith(LOG_ENDING)) return "a-log";
  return isUnderStore || path.endsWith(HALF_WRITTEN) ? "its-working-file" : "neither";
};
