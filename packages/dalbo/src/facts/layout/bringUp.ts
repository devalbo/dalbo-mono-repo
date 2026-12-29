import { type DatabaseStore, type StoreFolder, storeFolderSchema } from "dalbo-facts";
import { type BroughtUp, type StoreUp, storeUp } from "#src/facts/migrating/storeUp.ts";
import { withColumnsLeft } from "#src/facts/migrating/readOld.ts";
import type { BackupPath } from "./backup.ts";
import type { Making } from "./make.ts";

/** Who brings it up, and where a stopped run left its old rows: what it kept, or, an older dalbo's, the backup it made; null where there's neither. */
export interface BringingUp extends Pick<StoreUp, "by" | "kept"> {
  readonly rowsFrom: BackupPath | null;
}

/**
 * The store of `store`'s type in `folder` brought up to this dalbo's version (Design 2, its 4 and 5), its older dalbo's rows rewritten (slice-012c, R8).
 * Only SQLite's old rows can be in a backup alone: a migration of its drops a table.
 */
export const bringUpIn = (
  folder: StoreFolder,
  store: DatabaseStore,
  { by, kept, rowsFrom }: BringingUp,
  { sqliteIn, olderEvoluIn, rewriteFiles }: Making,
): Promise<BroughtUp> => {
  const keeping = store === "sqlite" ? sqliteIn(folder) : withColumnsLeft(olderEvoluIn(folder));
  return storeUp(keeping, {
    by,
    kept,
    backup: rowsFrom === null ? null : sqliteIn(storeFolderSchema.parse(rowsFrom)),
    keeps: (rewrite) => rewriteFiles.keep(folder, store, rewrite),
  });
};
