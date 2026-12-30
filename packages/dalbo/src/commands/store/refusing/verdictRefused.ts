import { type FilePath, filePathSchema, STORE_FILES, type StoreFolder } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import type { Refused } from "#src/commands/result.ts";
import { noStoreRefusal } from "#src/commands/signed/setAside.ts";
import { unreleasedOn } from "#src/commands/store/migrating/released.ts";
import {
  backupWords,
  olderUnreleased,
  refusalFor,
  SQLITE,
  storesOf,
  tooOld,
} from "#src/commands/store/refusals.ts";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import type { StoreConfig, StoreId } from "#src/facts/layout/config.ts";
import { isTooOld, type StoreVersion } from "#src/facts/layout/version.ts";
import type { JudgedWhere } from "#src/commands/store/judged.ts";

/** What a store was judged to be, but current, refused (slice-003a2c, Design 1). */

/** The newest whole backup of any of `stores`, by its time (choice 8): what a refusal names. */
const newestOf = async (
  ctx: Context,
  where: JudgedWhere,
  config: StoreConfig,
  stores: readonly StoreId[],
): Promise<BackupPath | null> => {
  // the JSON store has no backups: what it held is in git, whoever keeps its folder (Design 1)
  const types = config.stores.flatMap((entry) =>
    (entry.type === "sqlite" || entry.type === "evolu") && stores.includes(entry.id)
      ? [entry.type]
      : [],
  );
  const found = await Promise.all(
    types.map(
      async (store) =>
        (await ctx.facts.backups(where.folder, { repo: where.repoName, id: where.repo, store }))
          .whole,
    ),
  );
  return (
    found
      .flat()
      .toSorted((a, b) => a.time.localeCompare(b.time))
      .at(-1)?.path ?? null
  );
};

/** What SQLite keeps beside its file, each that's there: a `-wal` left is written over whatever file has the name next (slice-033d2). */
export const besideIn = async (ctx: Context, folder: StoreFolder): Promise<readonly FilePath[]> => {
  const files = ["-wal", "-shm"].map((end) =>
    filePathSchema.parse(`${folder}/${STORE_FILES.sqlite}${end}`),
  );
  const there = await Promise.all(files.map((file) => ctx.files.exists(file)));
  return files.filter((_file, at) => there[at] === true);
};

/**
 * A verdict but current refused: a lost or unreadable store's naming the newest backup; an older
 * shared store's, found by an unreleased dalbo, saying so (Design 4).
 */
export const refused = async (
  ctx: Context,
  version: Exclude<StoreVersion, { readonly is: "current" }>,
  config: StoreConfig,
  where: JudgedWhere,
): Promise<Refused> => {
  if (isTooOld(version)) return tooOld(where.folder);
  if (version.is === "older") {
    const unreleased = await unreleasedOn(ctx, where.folder, where.repo);
    return unreleased === null
      ? refusalFor(version, config, where)
      : olderUnreleased(where.folder, unreleased);
  }
  if (version.is === "missing") {
    return refusalFor(version, config, where, await newestOf(ctx, where, config, version.stores));
  }
  if (version.is !== "unreadable" && version.is !== "not-dalbos")
    return refusalFor(version, config, where);
  const file = filePathSchema.parse(`${where.folder}/${STORE_FILES.sqlite}`);
  const beside = await besideIn(ctx, where.folder);
  const its = { named: SQLITE, file, beside };
  if (storesOf(config).length > 1)
    return noStoreRefusal(version, where, { ...its, onlyStore: null });
  const newest = await newestOf(ctx, where, config, [version.store]);
  return noStoreRefusal(version, where, { ...its, onlyStore: backupWords(newest) });
};
