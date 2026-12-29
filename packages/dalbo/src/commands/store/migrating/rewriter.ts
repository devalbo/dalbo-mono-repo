import { defaultLabelsBlob, type JsonRoot, type Rewrite } from "dalbo-facts";
import { LineUnreadableError } from "dalbo-store-interface";
import { logsRewritten } from "#src/facts/migrating/logsUp.ts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import { REWRITES } from "#src/facts/migrating/steps.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { jsonRowInvalid, migrateFailed } from "#src/commands/store/refusing/rebuildRefusals.ts";
import type { Place } from "#src/commands/storeAccess.ts";
import type { Under } from "./under.ts";

/** Who rewrites an older dalbo's rows, for which migration, its labels naming dalbo's (R8). */
export const rewriterOf = async (place: Place): Promise<Rewriter> => ({
  runner: place.me,
  migration: REWRITES,
  labelsBlob: await defaultLabelsBlob(),
});

/** The JSON store's old rows rewritten, under the hold; or why not, nothing in it changed: a row that doesn't read, or its logs. */
export const jsonRewritten = async (
  { ctx, where, place, hold }: Under,
  root: JsonRoot,
): Promise<CommandResult<Rewrite>> => {
  try {
    const by = await rewriterOf(place);
    const up = await logsRewritten(ctx.facts.jsonIn(where.folder, root, hold), root, by);
    return up instanceof LineUnreadableError ? jsonRowInvalid(up) : succeeded(up);
  } catch (error) {
    return error instanceof LineUnreadableError
      ? jsonRowInvalid(error)
      : migrateFailed("the JSON store's logs", error, null);
  }
};
