import { shownWords } from "dalbo-brands";
import { slowRefused, unreleasedRefusal } from "./refusals.ts";
import { unreleasedOn } from "#src/commands/store/migrating/released.ts";
import type { Context } from "#src/adapters/ports.ts";
import type { FilePath } from "dalbo-facts";
import { JSONL_FS } from "dalbo-facts";
import type { BackupOf, BackupPath, Backups } from "#src/facts/layout/backup.ts";
import type { MigrationName } from "dalbo-store-interface";
import { EvoluBringUpFailed } from "#src/facts/layout/bringUpFailed.ts";
import { judge, storesIn } from "#src/facts/layout/version.ts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import type { BroughtUp } from "#src/facts/layout/bringUp.ts";
import { type GivenHash, REBUILDS } from "#src/facts/migrating/steps.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { type Place, placeOf, whereOf, type WriteArgs } from "#src/commands/storeAccess.ts";
import { configIn, entryFor, type JudgedWhere, notSetUp, refused } from "./judged.ts";
import { migrateFailed, oneAtATime, partway } from "./rebuildRefusals.ts";
import { isOneStore, type OneStore, rebuild } from "./rebuilding.ts";
import { review } from "#src/commands/store/migrating/reviewing.ts";
import { jsonBroughtUp } from "#src/commands/store/migrating/jsonMigrated.ts";
import { rewriterOf } from "#src/commands/store/migrating/rewriter.ts";
import { pagesOfRewritten } from "#src/commands/store/migrating/rewrittenPages.ts";
import { broughtUp, type MigrateSaid, type Under } from "#src/commands/store/migrating/under.ts";

/**
 * The newest whole backup a stopped run left, but this run's own: one at the version the store
 * still has, made by a run that never wrote the config (Design 2: "names any whole one the stopped
 * run left: that's the store as it was before, the one to keep"). A finished run's is older.
 */
const stoppedRun = (backups: Backups, own: BackupPath, entry: OneStore): BackupPath | null =>
  backups.whole
    .filter(
      ({ path, version }) =>
        path !== own && version?.name === entry.version.name && version.hash === entry.version.hash,
    )
    .at(-1)?.path ?? null;

/** Backed up, brought up and the config written, each step's failure named (Design 2, 2 to 6). */
const bringingUp = async (
  under: Under,
  entry: OneStore,
  {
    of,
    added,
    by,
  }: { readonly of: BackupOf; readonly added: readonly MigrationName[]; readonly by: Rewriter },
): Promise<CommandResult<MigrateSaid>> => {
  const { ctx, set } = under;
  const { folder } = under.where;
  let backup: BackupPath;
  try {
    backup = await ctx.facts.backUp(folder, of, ctx.now());
  } catch (error) {
    return migrateFailed("backing up", error, null);
  }
  let up: BroughtUp;
  try {
    up = await ctx.facts.bringUp(folder, entry.type, by);
  } catch (error) {
    const step =
      error instanceof EvoluBringUpFailed ? `evolu, for ${error.author}` : "sqlite's migrations";
    return migrateFailed(shownWords(step), error, backup);
  }
  try {
    await ctx.facts.writeConfig(folder, broughtUp(set, entry, under));
  } catch (error) {
    return migrateFailed("the config", error, backup);
  }
  const backups = await ctx.facts.backups(folder, of);
  const before = stoppedRun(backups, backup, entry);
  return succeeded({
    folder,
    store: entry.type,
    done: {
      is: "brought-up",
      backup,
      added,
      authors: up.authors,
      ids: up.ids,
      backups,
      before,
      repo: of.repo,
    },
  });
};

/** Whether a verdict is older by the migration that rebuilds (slice-003a2a, implementation 5). */
const rebuildsBy = (version: ReturnType<typeof judge>): boolean =>
  version.is === "older" && version.why.some((each) => each.missing.includes(REBUILDS));

/** The in-place way, as slice-003a2c built it: one store, brought up when it's older. */
const inPlace = async (under: Under, one: OneStore): Promise<CommandResult<MigrateSaid>> => {
  const { ctx, place, where, seen, set } = under;
  const version = judge(seen, ctx.facts.known, where.repo, [one.id]);
  if (version.is === "current") {
    return succeeded({ folder: where.folder, store: one.type, done: { is: "current" } });
  }
  if (version.is !== "older") return refused(ctx, version, set, where);
  const unreleased = await unreleasedOn(ctx, where.folder, where.repo);
  if (unreleased !== null) return unreleasedRefusal(unreleased);
  const added = version.why.flatMap((each) => each.missing);
  const of = { repo: place.repo, id: where.repo, store: one.type };
  return bringingUp(under, one, { of, added, by: await rewriterOf(place) });
};

/**
 * No `--reviewed`: the first run when every store is to be rebuilt, or one is rebuilt already from
 * the review there, which it refuses; else the in-place way, which refuses a store lost or
 * unreadable as any command does. A store current beside one to rebuild, with no review, is never
 * read as version 1's.
 */
const firstRun = async (under: Under): Promise<CommandResult<MigrateSaid>> => {
  const { ctx, place, where, seen, set, entry } = under;
  const each = set.stores.flatMap((one) =>
    isOneStore(one) ? [judge(seen, ctx.facts.known, where.repo, [one.id])] : [],
  );
  const steps = await ctx.facts.rebuilding(where.folder).steps();
  const halfway = steps !== null && steps.rebuilt.length > 0;
  const rebuilds = each.map((version) => rebuildsBy(version));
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
  const { ctx, place, where, seen, set, entry } = under;
  if (entry.type === "parity") return oneAtATime(set, where.asMe, hash);
  if (entry.type === JSONL_FS) return jsonBroughtUp(under, entry);
  const steps = await ctx.facts.rebuilding(where.folder).steps();
  const version = judge(seen, ctx.facts.known, where.repo, [entry.id]);
  if (steps?.moving?.store !== entry.type && !rebuildsBy(version)) return inPlace(under, entry);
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
  ctx: Context,
  place: Place,
  where: JudgedWhere,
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
  const under = { ctx, place, where, seen, set, entry: entry.data };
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
  const done = await ctx.facts.holdingLock(where.folder, () =>
    slowRefused(where.now, () => underLock(ctx, place.data, where, hash)),
  );
  if (done.success && done.data.done.is === "read" && done.data.done.ids.size > 0)
    await pagesOfRewritten(ctx, where, place.data.me);
  return done;
};
