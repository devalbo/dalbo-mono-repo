import type { FilePath } from "dalbo-facts";
import { StoreUnreadable } from "dalbo-store-json";
import type { Context } from "#src/adapters/ports.ts";
import { type CopyDone, copiedIn } from "./filling.ts";
import { isStopped, stoppedRefusal } from "./stoppedRefusal.ts";
import { listRefused } from "#src/commands/store/refusing/listRefused.ts";
import { StoreMovedOn } from "#src/commands/store/judged.ts";
import { logUnreadable, refusedBy, slowOrConfig } from "#src/commands/store/refusals.ts";
import { toldOf } from "#src/recording/trouble/watch/faults.ts";
import type { CommandResult } from "#src/commands/result.ts";
import { placeOf, whereOf, type WriteArgs } from "#src/commands/storeAccess.ts";

/**
 * `dalbo facts copy` (slice-002a2, Design 5; slice-003a3, Designs 5 and 6): writes every fact one
 * store holds and another doesn't, each as it is, by its content id. SQLite and the JSON store take
 * what the others hold, each fact as its own author; the running author's own Evolu database takes
 * their facts, and never another author's (devalbo, 2026-12-07: "facts copy should only write to
 * its author's DB... shared groups are for multi-user writes"), so another author's gap is left for
 * them. Nothing else is written or changed: it copies, and never patches. A store lost, or a JSON
 * store added to the config by hand, it fills, where every other command is refused; with one store
 * there's nothing to copy between (slice-003a2c, choice 9).
 */
export const copyFacts = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
): Promise<CommandResult<CopyDone>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) {
    return place;
  }
  const where = await whereOf(ctx, place.data);
  try {
    return await listRefused(ctx, where, () => copiedIn(ctx, place.data, where));
  } catch (thrown) {
    return refusedBy(thrown, (error) => {
      if (isStopped(error)) return toldOf(ctx, stoppedRefusal(error, place.data), place.data.me);
      if (error instanceof StoreMovedOn) return { success: false, error: error.refusal };
      if (error instanceof StoreUnreadable) return logUnreadable(error, where.asMe);
      return slowOrConfig(error, where.now);
    });
  }
};
