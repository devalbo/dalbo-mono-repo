import { storeNamed } from "dalbo-store-interface";
import type { Context } from "#src/adapters/ports.ts";
import type { Refused } from "#src/commands/result.ts";
import { type NoStore, noStoreRefusal } from "#src/commands/signed/setAside.ts";
import type { JudgedWhere } from "#src/commands/store/judged.ts";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import {
  heldEntriesOf,
  isInFolder,
  type StoreConfig,
  type StoreId,
} from "#src/facts/layout/config.ts";
import { filesOf, inFolderOf } from "./keptWhere.ts";
import { backupWords } from "./lostRefused.ts";

/** A file that's there and is no store, and the newest backup there is to go back to. */

/** The newest whole backup of any of `stores`, by its time (choice 8): what a refusal names. */
export const newestOf = async (
  ctx: Context,
  where: JudgedWhere,
  config: StoreConfig,
  stores: readonly StoreId[],
): Promise<BackupPath | null> => {
  // the JSON store has no backups: what it held is in git, whoever keeps its folder (Design 1)
  const types = config.stores
    .filter((entry) => isInFolder(entry))
    .filter(({ id }) => stores.includes(id))
    .map(({ type }) => type);
  const found = await Promise.all(
    types.map(async (store) => {
      const backups = await ctx.facts.backups(where.folder, {
        repo: where.repoName,
        id: where.repo,
        store,
      });
      return backups.whole;
    }),
  );
  return (
    found
      .flat()
      .toSorted((a, b) => a.time.localeCompare(b.time))
      .at(-1)?.path ?? null
  );
};

/** A file that's there and is no store, refused by its own name, with what's beside it. */
export const noStoreIn = async (
  ctx: Context,
  version: NoStore,
  config: StoreConfig,
  where: JudgedWhere,
): Promise<Refused> => {
  const type = heldEntriesOf(config).find(({ id }) => id === version.store)?.type;
  const its = await inFolderOf(ctx, where.folder, type);
  const files = await filesOf(ctx, where.folder, its);
  const aside = { named: storeNamed(its.store), ...files };
  if (heldEntriesOf(config).length > 1)
    return noStoreRefusal(version, where, { ...aside, onlyStore: null });
  const newest = await newestOf(ctx, where, config, [version.store]);
  return noStoreRefusal(version, where, {
    ...aside,
    onlyStore: backupWords({ kept: ctx.facts.inFolder(where.folder), newest }),
  });
};
