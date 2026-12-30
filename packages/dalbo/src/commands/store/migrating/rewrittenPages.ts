import type { Agent } from "dalbo-facts";
import { recordsEntryOf } from "#src/facts/layout/config.ts";
import type { Context } from "#src/adapters/ports.ts";
import { judge, madeStoreOf, storesIn } from "#src/facts/layout/version.ts";
import { pagesLeft } from "#src/pages/pagesLeft.ts";
import { succeeded } from "#src/commands/result.ts";
import {
  configIn,
  type JudgedWhere,
  notSetUp,
  stillCurrentBy,
} from "#src/commands/store/judged.ts";
import { refused } from "#src/commands/store/refusing/verdictRefused.ts";

/** Every page rendered from rows it has rewritten, once it has let the store go: they may have new ids, so it left all of them (slice-033c, Design 13a). */
export const pagesOfRewritten = async (
  ctx: Context,
  where: JudgedWhere,
  me: Agent,
): Promise<void> => {
  const judging = async () => {
    const seen = await ctx.facts.look(where.folder);
    const config = configIn(seen.config, where.folder, where.repo);
    if (!config.success) return config;
    const set = config.data;
    const json = set === null ? undefined : recordsEntryOf(set);
    if (set === null || json === undefined) return notSetUp(storesIn(seen), where);
    const version = judge(seen, ctx.facts.known, where.repo, [json.id]);
    return version.is === "current" ? succeeded(set) : refused(ctx, version, set, where);
  };
  const set = await judging();
  if (!set.success) return;
  const as = { author: me, held: null, stillCurrent: stillCurrentBy(judging) };
  await pagesLeft(ctx, madeStoreOf(where.folder, set.data), as);
};
