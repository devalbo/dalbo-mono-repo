import { LineUnreadableError } from "dalbo-store-interface";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandResult } from "#src/commands/result.ts";
import { StoreMovedOn } from "#src/commands/store/judged.ts";
import { logUnreadable, refusedBy, slowOrConfig } from "#src/commands/store/refusals.ts";
import { toldOf } from "#src/recording/trouble/watch/faults.ts";
import type { CopyAsked } from "./filling.ts";
import { isStopped, stoppedRefusal } from "./stoppedRefusal.ts";

/** What stopped `facts copy`, refused, with which stores had theirs by then; thrown on where it's no store's (slice-033d2, Design 2). */
export const copyRefused = (
  ctx: Context,
  thrown: Parameters<typeof refusedBy>[0],
  { place, where }: CopyAsked,
): CommandResult<never> =>
  refusedBy(thrown, (error) => {
    if (isStopped(error))
      return toldOf(
        ctx,
        stoppedRefusal(error, { ...place, now: where.now }, ctx.facts.failedWhere),
        place.me,
      );
    if (error instanceof StoreMovedOn) return { success: false, error: error.refusal };
    if (error instanceof LineUnreadableError) return logUnreadable(error, where.asMe);
    return slowOrConfig(error, where.now);
  });
