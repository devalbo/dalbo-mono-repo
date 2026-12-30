import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { refused } from "#src/commands/store/refusing/verdictRefused.ts";
import { unreleasedRefusal } from "#src/commands/store/refusals.ts";
import { isTooOld } from "#src/facts/layout/version.ts";
import { bringingUp, tried } from "./broughtUpBy.ts";
import { unreleasedOn } from "./released.ts";
import { isCurrent, keptIn, rewriterOf } from "./rewriter.ts";
import { oldRowsIn } from "./rowsLost.ts";
import { type BringUp, standingOf } from "./standing.ts";
import { atVersion, type MigrateSaid, type OneStore, type Under } from "./under.ts";

/** `facts migrate` in place, one store a run (slice-003a2c, Design 2): backed up, brought up, and its version written in the config last. */

/** An old file put back is behind its config: the config put to it before anything else, so a stop from here leaves what every stop leaves (slice-062, Design 5). */
const configPut = (
  { ctx, set, where }: Under,
  entry: OneStore,
  { configFirst }: BringUp,
): Promise<CommandResult<null | void>> => {
  if (configFirst === null) return Promise.resolve(succeeded(null));
  const config = atVersion(set, entry, configFirst);
  return tried("the config", null, () => ctx.facts.writeConfig(where.folder, config));
};

export const inPlace = async (under: Under, one: OneStore): Promise<CommandResult<MigrateSaid>> => {
  const { ctx, place, where, set } = under;
  const left = await keptIn(under, one);
  if (!left.success) return left;
  const { version, bringUp: todo } = await standingOf(under, one);
  if (version.is === "current") return isCurrent(under, one, left.data);
  if (todo === null || isTooOld(version)) return refused(ctx, version, set, where);
  const unreleased = await unreleasedOn(ctx, where.folder, where.repo);
  if (unreleased !== null) return unreleasedRefusal(unreleased);
  const by = await rewriterOf(place, left.data);
  const run = { of: { repo: place.repo, id: where.repo, store: one.type }, by, kept: left.data };
  const rowsFrom = await oldRowsIn(under, todo, run);
  if (!rowsFrom.success) return rowsFrom;
  const put = await configPut(under, one, todo);
  if (!put.success) return put;
  return bringingUp(under, one, { ...run, todo, rowsFrom: rowsFrom.data });
};
