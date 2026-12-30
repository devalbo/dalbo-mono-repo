import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  type DatabaseStore,
  type OldRow,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import { storesToMigrate } from "#src/adapters/node/migrating/storesToMigrate.ts";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import type { Making } from "#src/adapters/opening/make.ts";
import { checkedRowsIn } from "#src/facts/migrating/readOld.ts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import { keptFor, RUN_FILE } from "./runFile.ts";
import { type RanOver, ranOver } from "./ranOver.ts";

/** A store in a database brought up by itself, as a run of `facts migrate` brings it, going on from one that stopped (slice-062h, Design 3). */

/** Who brings it up, and the backup its old rows are in, where an older dalbo's run stopped; null where none did. */
export interface UpFrom {
  readonly by: Rewriter;
  readonly rowsFrom: BackupPath | null;
}

const jsonAt = (): never => {
  throw new Error("a store in a database is asked for");
};
const rowsAt = (from: UpFrom["rowsFrom"], { sqliteIn }: Making): Promise<readonly OldRow[]> =>
  from === null ? Promise.resolve([]) : checkedRowsIn(sqliteIn(storeFolderSchema.parse(from)));

/** `store` in `folder`, going on from what a run that stopped kept there. */
export const broughtUpIn = async (
  folder: StoreFolder,
  store: DatabaseStore,
  { by, rowsFrom }: UpFrom,
  making: Making,
): Promise<RanOver> => {
  // What's kept has the leave that the folder's config has.
  await writeFile(join(folder, STORE_FILES.config), "", { flag: "a" });
  const left = await RUN_FILE.left(folder);
  const kept = left.is === "left" ? left.kept : null;
  const [one] = storesToMigrate(
    { folder, holds: [store], recordsFolder: null },
    { ...making, jsonAt },
  );
  if (one === undefined) throw new Error("the store asked for is given");
  const rows = await rowsAt(rowsFrom, making);
  const as = kept ?? by;
  return ranOver(
    one,
    { before: [{ store, rows }], kept: kept?.rows ?? null, by: as },
    {
      keep: ({ found }) => RUN_FILE.keep(folder, { ...keptFor(store, as), rows: found }),
      forget: () => RUN_FILE.forget(folder),
    },
  );
};
