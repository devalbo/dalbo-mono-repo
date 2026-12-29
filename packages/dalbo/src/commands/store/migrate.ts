import { slowRefused } from "./refusals.ts";
import type { Context } from "#src/adapters/ports.ts";
import type { FilePath } from "dalbo-facts";
import { JSONL_FS } from "dalbo-facts";
import { storesIn } from "#src/facts/layout/version.ts";
import { type GivenHash, REBUILDS } from "#src/facts/migrating/steps.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { placeOf, whereOf, type WriteArgs } from "#src/commands/storeAccess.ts";
import { configIn, entryFor, notSetUp } from "./judged.ts";
import { listRefused } from "#src/commands/store/refusing/listRefused.ts";
import { oneAtATime, partway } from "#src/commands/store/refusing/rebuildRefusals.ts";
import { isOneStore, rebuild } from "./rebuilding.ts";
import { review } from "#src/commands/store/migrating/reviewing.ts";
import { inPlace } from "#src/commands/store/migrating/inPlace.ts";
import { jsonBroughtUp } from "#src/commands/store/migrating/json/jsonMigrated.ts";
import { pagesOfRewritten } from "#src/commands/store/migrating/rewrittenPages.ts";
import { type Standing, standingOf } from "#src/commands/store/migrating/standing.ts";
import { broughtUp, type MigrateSaid, type Under } from "#src/commands/store/migrating/under.ts";

/** Whether a verdict is older by the migration that rebuilds (slice-003a2a, implementation 5). */
const rebuildsBy = ({ version }: Standing): boolean =>
  version.is === "older" && version.why.some((each) => each.missing.includes(REBUILDS));

/**
 * No `--reviewed`: the first run when every store is to be rebuilt, or one is rebuilt already from
 * the review there, which it refuses; else the in-place way, which refuses a store lost or
 * unreadable as any command does. A store current beside one to rebuild, with no review, is never
 * read as version 1's.
 */
const firstRun = async (under: Under): Promise<CommandResult<MigrateSaid>> => {
  const { ctx, place, where, set, entry } = under;
  const ones = set.stores.filter((one) => isOneStore(one));
  const each = await Promise.all(ones.map((one) => standingOf(under, one)));
  const steps = await ctx.facts.rebuilding(where.folder).steps();
  const halfway = steps !== null && steps.rebuilt.length > 0;
  const rebuilds = each.map((standing) => rebuildsBy(standing));
  // A set with no SQLite or Evolu has none to rebuild: never the first run's (cl-vk7's review of
  // slice-012c's verification, MIGRATE-J1: a JSON store alone was read as version 1's).
  const rebuildsAll = rebuilds.length > 0 && rebuilds.every(Boolean);
  if (rebuildsAll || (halfway && rebuilds.includes(true))) {
    const made = await review(ctx, place, where, set);
    if (!made.success) return made;
    const [store = "sqlite"] = made.data.stores;
    return succeeded({ folder: where.folder, store, done: made.data });
  }
  if (entry.type === JSONL_FS) return jsonBroughtUp(under, entry);
  return entry.type === "parity" ? oneAtATime(set, where.asMe, null) : inPlace(under, entry);
};

/** `--reviewed <hash>`: the store's second run, or, between its moves, the moves left. */
const secondRun = async (under: Under, hash: GivenHash): Promise<CommandResult<MigrateSaid>> => {
  const { ctx, place, where, set, entry } = under;
  if (entry.type === "parity") return oneAtATime(set, where.asMe, hash);
  if (entry.type === JSONL_FS) return jsonBroughtUp(under, entry);
  const steps = await ctx.facts.rebuilding(where.folder).steps();
  const standing = await standingOf(under, entry);
  if (steps?.moving?.store !== entry.type && !rebuildsBy(standing)) return inPlace(under, entry);
  const done = await rebuild(ctx, { place, where, entry }, broughtUp(set, entry, under), hash);
  return done.success
    ? succeeded({ folder: where.folder, store: entry.type, done: done.data })
    : done;
};

/**
 * Under the lock: judged again, refused between a store's moves but for its own second run, then
 * the first run, the second, or the in-place way (Design 2, 1; slice-003a2a, implementation 5).
 */
const underLock = async (
  { ctx, place, where, hold }: Pick<Under, "ctx" | "place" | "where" | "hold">,
  hash: GivenHash | null,
): Promise<CommandResult<MigrateSaid>> => {
  const seen = await ctx.facts.look(where.folder);
  const config = configIn(seen.config, where.folder, where.repo);
  if (!config.success) return config;
  const set = config.data;
  if (set === null) return notSetUp(storesIn(seen), where);
  const entry = entryFor(ctx, set, where.folder);
  if (!entry.success) return entry;
  const steps = await ctx.facts.rebuilding(where.folder).steps();
  const moving = steps?.moving ?? null;
  if (steps !== null && moving !== null && (hash === null || moving.store !== entry.data.type)) {
    return partway(where.folder, moving, steps, where.asMe);
  }
  const under = { ctx, place, where, hold, seen, set, entry: entry.data };
  return hash === null ? firstRun(under) : secondRun(under, hash);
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
  hash: GivenHash | null = null,
): Promise<CommandResult<MigrateSaid>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) return place;
  const where = await whereOf(ctx, place.data);
  const done = await ctx.facts.holdingLock(where.folder, (hold) =>
    listRefused(ctx, where, () =>
      slowRefused(where.now, () => underLock({ ctx, place: place.data, where, hold }, hash)),
    ),
  );
  if (done.success && done.data.done.is === "read" && done.data.done.ids.size > 0)
    await pagesOfRewritten(ctx, where, place.data.me);
  return done;
};
