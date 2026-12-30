import { slowRefused } from "./refusals.ts";
import type { Context } from "#src/adapters/ports.ts";
import type { FilePath, LockHold } from "dalbo-facts";
import { isHeld } from "#src/facts/layout/config.ts";
import { storesIn } from "#src/facts/layout/version.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { type Place, placeOf, whereOf, type WriteArgs } from "#src/commands/storeAccess.ts";
import { configIn, entryFor, type JudgedWhere, notSetUp } from "./judged.ts";
import { listRefused } from "#src/commands/store/refusing/listRefused.ts";
import { pagesOfRewritten } from "#src/commands/store/migrating/rewrittenPages.ts";
import { type MigrateSaid, outcomeOf } from "#src/commands/store/migrating/said/outcome.ts";
import { type RunDone, wholeRun } from "#src/commands/store/migrating/whole/wholeRun.ts";

interface Asked {
  readonly ctx: Context;
  readonly place: Place;
  readonly where: JudgedWhere;
}

interface Did {
  readonly said: MigrateSaid;
  /** Rows were given to a store, or taken from it, so its pages are to be made. */
  readonly hasChangedRows: boolean;
}

const changedRows = ({ brought, scope: { plan } }: RunDone): boolean =>
  brought !== null &&
  plan.lost.length + plan.each.flatMap(({ gone, rows }) => [...gone, ...rows]).length > 0;

/** Under the lock: judged again, then brought up; the one store that `DALBO_STORE` names, where it names one. */
const underLock = async (
  { ctx, place, where }: Asked,
  hold: LockHold,
): Promise<CommandResult<Did>> => {
  const seen = await ctx.facts.look(where.folder);
  const config = configIn(seen.config, where.folder, where.repo);
  if (!config.success) return config;
  const { data: set } = config;
  if (set === null) return notSetUp(storesIn(seen), where);
  const entry = entryFor(ctx, set, where.folder);
  if (!entry.success) return entry;
  const named = isHeld(entry.data) ? entry.data.type : null;
  const under = { ctx, place, where, hold, seen, set };
  const run = await wholeRun(under, named);
  if (!run.success) return run;
  const said = await outcomeOf(under, run.data, named);
  return succeeded({ said, hasChangedRows: changedRows(run.data) });
};

/**
 * `dalbo facts migrate` (slice-062h, Design 3): brings every store of the folder to this dalbo's version in one run, under its lock, and leaves them
 * the same as each other: each older one backed up, its migrations added, given the rows it lacks, and its version written in the config last.
 */
export const migrate = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
): Promise<CommandResult<MigrateSaid>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) return place;
  const where = await whereOf(ctx, place.data);
  const asked = { ctx, place: place.data, where };
  const done = await ctx.facts.holdingLock(where.folder, (hold) =>
    listRefused(ctx, where, () => slowRefused(where.now, () => underLock(asked, hold))),
  );
  if (!done.success) return done;
  const { said, hasChangedRows } = done.data;
  if (hasChangedRows) await pagesOfRewritten(ctx, where, place.data.me);
  return succeeded(said);
};
