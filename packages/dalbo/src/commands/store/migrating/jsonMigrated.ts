import { JSONL_FS, type Rewrite } from "dalbo-facts";
import { LineUnreadableError } from "dalbo-store-interface";
import { judge } from "#src/facts/layout/version.ts";
import { rewriterOf } from "#src/commands/store/migrating/rewriter.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { refused } from "#src/commands/store/refusing/verdictRefused.ts";
import { jsonRowInvalid, migrateFailed } from "#src/commands/store/refusing/rebuildRefusals.ts";
import { unreleasedRefusal } from "#src/commands/store/refusals.ts";
import { unreleasedOn } from "#src/commands/store/migrating/released.ts";
import { broughtUp, type MigrateSaid, type Under } from "#src/commands/store/migrating/under.ts";

/** The JSON store brought up by `facts migrate` (slice-012c, Design 7). */

/**
 * The JSON store's entry, named alone (slice-012c, Design 7, A): current, it says so; a migration
 * behind, every row in its logs read under this dalbo's schemas, then its config's claim moved; no
 * backup, its history being git's. A row that doesn't read is refused, `MIGRATE_ROW_INVALID`,
 * naming its log and line, nothing changed.
 */
export const jsonBroughtUp = async (
  under: Under,
  json: Extract<Under["entry"], { readonly type: typeof JSONL_FS }>,
): Promise<CommandResult<MigrateSaid>> => {
  const { ctx, where, seen, set } = under;
  const version = judge(seen, ctx.facts.known, where.repo, [json.id]);
  if (version.is === "current") {
    return succeeded({ folder: where.folder, store: JSONL_FS, done: { is: "current" } });
  }
  if (version.is !== "older") return refused(ctx, version, set, where);
  const unreleased = await unreleasedOn(ctx, where.folder, where.repo);
  if (unreleased !== null) return unreleasedRefusal(unreleased);
  let rewrite: Rewrite;
  try {
    rewrite = await ctx.facts.rewriteJson(json.config.root, await rewriterOf(under.place));
  } catch (error) {
    return error instanceof LineUnreadableError
      ? jsonRowInvalid(error)
      : migrateFailed("the JSON store's logs", error, null);
  }
  try {
    await ctx.facts.writeConfig(where.folder, broughtUp(set, json, under));
  } catch (error) {
    return migrateFailed("the config", error, null);
  }
  return succeeded({
    folder: where.folder,
    store: JSONL_FS,
    done: {
      is: "read",
      added: version.why.flatMap((each) => each.missing),
      ids: rewrite.ids,
    },
  });
};
