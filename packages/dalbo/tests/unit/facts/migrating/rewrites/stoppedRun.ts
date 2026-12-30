import { VERSION_4 } from "dalbo-store-sqlite/shared-test";
import { scratchFolder } from "dalbo-facts/shared-test";
import {
  type FactId,
  type OldRow,
  repoSchema,
  type Rewrite,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import { type BackupOf, type BackupPath, backUp } from "#src/facts/layout/backup.ts";
import { broughtUpIn } from "#tests/helpers/older/bringing/databaseUp.ts";
import { checkedRowsIn } from "#src/facts/migrating/readOld.ts";
import { type Stopped, stoppedBackupIn } from "#src/facts/migrating/stoppedBackup.ts";
import { REWRITER, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { sixthHolding } from "#tests/helpers/older/oldStore.ts";
import { keptIn, COPYING, MAKING } from "#tests/helpers/sqlite/kept.ts";

/** A `facts migrate` that stopped, finished from its backup, by real files (slice-062, Design 6; cl-vk7/697#1). */

/** Who finishes a run. */
type Finisher = Stopped["by"];

const OF: BackupOf = {
  repo: repoSchema.parse("dalbo-mono-repo"),
  id: null,
  store: "sqlite",
};
/** When a run's backup was made, and a later one's. */
const FIRST = Date.UTC(2026, 11, 13);
export const LATER = Date.UTC(2026, 11, 14);
/** Another who finishes what a run left. */
export const BY_VK7: Finisher = { ...REWRITER, runner: VK7 };

/** A store, and the backup made of it. */
interface BackedUp {
  readonly folder: StoreFolder;
  readonly backup: BackupPath;
}

/** An older dalbo's store with `rows` in it, and no backup. */
export const olderHolding = (rows: readonly OldRow[]): StoreFolder => {
  const folder = storeFolderSchema.parse(scratchFolder().folder);
  sixthHolding(folder, rows);
  return folder;
};

/** Its store backed up at `now`. */
export const backUpAt = (folder: StoreFolder, now: typeof LATER): Promise<BackupPath> =>
  backUp(folder, OF, now, COPYING);

/** An older dalbo's store with `rows` in it, backed up at `FIRST`, as a run does before its migrations. */
export const backedUp = async (rows: readonly OldRow[]): Promise<BackedUp> => {
  const folder = olderHolding(rows);
  const backup = await backUpAt(folder, FIRST);
  return { folder, backup };
};

/** Its migrations run, and no more: where the run stopped. */
export const migrated = async (folder: StoreFolder): Promise<void> => {
  await keptIn(folder).broughtUp();
};

/** The run that stopped at the sixth migration, finished `by`. */
export const stoppedAtSixth = (by: Finisher): Stopped => {
  const at = VERSION_4.at(5);
  if (at === undefined) throw new Error("dalbo has a sixth migration");
  return { of: OF, at, by };
};

/** The store in `folder` finished from its stopped run's backup: the old ids' new ones. */
export const finished = async (
  folder: StoreFolder,
  by: Finisher,
): ReturnType<typeof broughtUpIn> => {
  const rowsFrom = await stoppedBackupIn(folder, stoppedAtSixth(by), keptIn);
  if (rowsFrom === null) throw new Error("the stopped run's backup is there");
  return broughtUpIn(folder, "sqlite", { by, rowsFrom: rowsFrom.path }, MAKING);
};

export const idsIn = async (folder: StoreFolder): Promise<readonly FactId[]> => {
  const rows = await checkedRowsIn(keptIn(folder));
  return rows.map(({ id }) => id).toSorted();
};

/** Whether a row that's written is a label, and none of the rewrite's own. */
export const isOtherLabel = ({ fact }: Rewrite["written"][number]): boolean =>
  fact.type === "rowLabelled" && fact.label !== "migrated";
