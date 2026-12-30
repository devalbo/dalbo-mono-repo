import { slowRefused } from "./refusals.ts";
import type { Context } from "#src/adapters/ports.ts";
import type { FilePath } from "dalbo-facts";
import { JSONL_FS } from "dalbo-facts";
import { storesIn } from "#src/facts/layout/version.ts";
import type { CommandResult } from "#src/commands/result.ts";
import { placeOf, whereOf, type WriteArgs } from "#src/commands/storeAccess.ts";
import { configIn, entryFor, notSetUp } from "./judged.ts";
import { listRefused } from "#src/commands/store/refusing/listRefused.ts";
import { oneAtATime } from "#src/commands/store/refusing/migrateRefusals.ts";
import { inPlace } from "#src/commands/store/migrating/inPlace.ts";
import { jsonBroughtUp } from "#src/commands/store/migrating/json/jsonMigrated.ts";
import { pagesOfRewritten } from "#src/commands/store/migrating/rewrittenPages.ts";
import type { MigrateSaid, Under } from "#src/commands/store/migrating/under.ts";

/** Under the lock: judged again, then the one store named brought up (Design 2, 1). */
const underLock = async ({
  ctx,
  place,
  where,
  hold,
}: Pick<Under, "ctx" | "place" | "where" | "hold">): Promise<CommandResult<MigrateSaid>> => {
  const seen = await ctx.facts.look(where.folder);
  const config = configIn(seen.config, where.folder, where.repo);
  if (!config.success) return config;
  const set = config.data;
  if (set === null) return notSetUp(storesIn(seen), where);
  const entry = entryFor(ctx, set, where.folder);
  if (!entry.success) return entry;
  const under = { ctx, place, where, hold, seen, set, entry: entry.data };
  if (entry.data.type === "parity") return oneAtATime(set, where.asMe);
  return entry.data.type === JSONL_FS
    ? jsonBroughtUp(under, entry.data)
    : inPlace(under, entry.data);
};

/**
 * `dalbo facts migrate` (slice-003a2c, Design 2): brings the store `DALBO_STORE` names to this
 * dalbo's version, one store a run, under the folder's lock: backed up, its migrations added (each
 * author's Evolu database opened), then its version written in the config. Writes no fact.
 */
export const migrate = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
): Promise<CommandResult<MigrateSaid>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) return place;
  const where = await whereOf(ctx, place.data);
  const done = await ctx.facts.holdingLock(where.folder, (hold) =>
    listRefused(ctx, where, () =>
      slowRefused(where.now, () => underLock({ ctx, place: place.data, where, hold })),
    ),
  );
  if (done.success && done.data.done.is === "read" && done.data.done.ids.size > 0)
    await pagesOfRewritten(ctx, where, place.data.me);
  return done;
};
