import type { Context } from "#src/adapters/ports.ts";
import type { Refused } from "#src/commands/result.ts";
import type { JudgedWhere } from "#src/commands/store/judged.ts";
import { unreleasedOn } from "#src/commands/store/migrating/released.ts";
import { olderUnreleased, refusalFor, tooOld } from "#src/commands/store/refusals.ts";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import { isTooOld, type StoreVersion } from "#src/facts/layout/version.ts";
import { newestOf, noStoreIn } from "./noStoreIn.ts";

/** What a store was judged to be, but current, refused (slice-003a2c, Design 1). */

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
  const { folder } = where;
  if (isTooOld(version)) return tooOld(folder);
  const told = { ...where, kept: ctx.facts.inFolder(folder), newest: null };
  if (version.is === "older") {
    const unreleased = await unreleasedOn(ctx, folder, where.repo);
    return unreleased === null
      ? refusalFor(version, config, told)
      : olderUnreleased(folder, unreleased);
  }
  if (version.is === "missing") {
    const newest = await newestOf(ctx, where, config, version.stores);
    return refusalFor(version, config, { ...told, newest });
  }
  if (version.is !== "unreadable" && version.is !== "not-dalbos")
    return refusalFor(version, config, told);
  return noStoreIn(ctx, version, config, where);
};
