import type { JsonRoot, Rewrite } from "dalbo-facts";
import { LineUnreadableError } from "dalbo-store-interface";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { rewriterOf } from "#src/commands/store/migrating/rewriter.ts";
import type { Under } from "#src/commands/store/migrating/under.ts";
import { jsonRowInvalid, migrateFailed } from "#src/commands/store/refusing/rebuildRefusals.ts";
import { logsRewritten } from "#src/facts/migrating/logsUp.ts";

/** The JSON store's old rows rewritten, under the hold; or why not, nothing in it changed: a row that doesn't read, or its logs. */
export const jsonRewritten = async (
  { ctx, where, place, hold }: Under,
  root: JsonRoot,
): Promise<CommandResult<Rewrite>> => {
  try {
    const by = await rewriterOf(place, null);
    const up = await logsRewritten(ctx.facts.jsonIn(where.folder, root, hold), root, by);
    return up instanceof LineUnreadableError ? jsonRowInvalid(up) : succeeded(up);
  } catch (error) {
    return error instanceof LineUnreadableError
      ? jsonRowInvalid(error)
      : migrateFailed("the JSON store's logs", error, null);
  }
};
