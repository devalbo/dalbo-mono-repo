import {
  type HeldStore,
  type JsonRoot,
  jsonRootSchema,
  JSONL_FS,
  type StoreFolder,
} from "dalbo-facts";
import type {
  EvoluKeepings,
  ListKeepingIn,
  PagesKeeping,
  StoreToMigrate,
} from "#src/facts/layout/keeping.ts";
import { checkedLinesIn, checkedRowsIn, withColumnsLeft } from "#src/facts/migrating/readOld.ts";

/** Each store of a folder as `facts migrate` goes over it, whatever its version (slice-062h, Design 3), so that the run never asks which it is. */

/** What each is looked after by. */
interface Migrating extends Pick<EvoluKeepings, "olderEvoluIn"> {
  readonly sqliteIn: ListKeepingIn;
  /** The JSON store at that root, under the hold the run has. */
  readonly jsonAt: (root: JsonRoot) => PagesKeeping;
}

/** The stores there are, in the config's order, and where the JSON store's files are; null where there's none. */
interface Holds {
  readonly folder: StoreFolder;
  readonly holds: readonly HeldStore[];
  readonly jsonRoot: JsonRoot | null;
}

const jsonToMigrate = (root: JsonRoot, jsonAt: Migrating["jsonAt"]): StoreToMigrate => {
  const keeping = jsonAt(root);
  return {
    store: JSONL_FS,
    copiedBy: "anybody",
    keeping,
    rowsFound: () => checkedLinesIn(keeping, root),
  };
};

export const storesToMigrate = (
  { folder, holds, jsonRoot }: Holds,
  { sqliteIn, olderEvoluIn, jsonAt }: Migrating,
): readonly StoreToMigrate[] =>
  holds.map((store) => {
    if (store === JSONL_FS) return jsonToMigrate(jsonRootSchema.parse(jsonRoot), jsonAt);
    const isOwn = store === "evolu";
    const keeping = isOwn ? withColumnsLeft(olderEvoluIn(folder)) : sqliteIn(folder);
    return {
      store,
      copiedBy: isOwn ? "its-author" : "anybody",
      keeping,
      rowsFound: () => checkedRowsIn(keeping),
    };
  });
