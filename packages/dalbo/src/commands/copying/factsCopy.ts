import type { FilePath } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { listRefused } from "#src/commands/store/refusing/listRefused.ts";
import type { CommandResult } from "#src/commands/result.ts";
import { placeOf, whereOf, type WriteArgs } from "#src/commands/storeAccess.ts";
import { copyRefused } from "./copyRefused.ts";
import { type CopyDone, copiedIn } from "./filling.ts";
import { copyReached } from "./stopped.ts";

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
  const asked = { place: place.data, where, reached: copyReached() };
  try {
    return await listRefused(ctx, where, () => copiedIn(ctx, asked));
  } catch (thrown) {
    return copyRefused(ctx, thrown, asked);
  }
};
