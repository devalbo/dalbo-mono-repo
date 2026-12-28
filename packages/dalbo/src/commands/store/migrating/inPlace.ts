import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { refused } from "#src/commands/store/refusing/verdictRefused.ts";
import type { OneStore } from "#src/commands/store/rebuilding.ts";
import { unreleasedRefusal } from "#src/commands/store/refusals.ts";
import { bringingUp, tried } from "./broughtUpBy.ts";
import { unreleasedOn } from "./released.ts";
import { rewriterOf } from "./rewriter.ts";
import { oldRowsIn } from "./rowsLost.ts";
import { type BringUp, standingOf } from "./standing.ts";
import { atVersion, type MigrateSaid, type Under } from "./under.ts";

/** `facts migrate` in place, one store a run (slice-003a2c, Design 2): backed up, brought up, and its version written in the config last. */

/** An old file put back is behind its config: the config put to it before anything else, so a stop from here leaves what every stop leaves (slice-062, Design 5). */
const configPut = async (
  { ctx, set, where }: Under,
  entry: OneStore,
  { configFirst }: BringUp,
): Promise<CommandResult<null>> => {
  if (configFirst === null) return succeeded(null);
  const config = atVersion(set, entry, configFirst);
  const written = await tried("the config", null, () =>
    ctx.facts.writeConfig(where.folder, config),
  );
  return written.success ? succeeded(null) : written;
};

export const inPlace = async (under: Under, one: OneStore): Promise<CommandResult<MigrateSaid>> => {
  const { ctx, place, where, set } = under;
  const { folder } = where;
  const { version, bringUp: todo } = await standingOf(under, one);
  if (version.is === "current")
    return succeeded({ folder, store: one.type, done: { is: "current" } });
  if (todo === null) return refused(ctx, version, set, where);
  const unreleased = await unreleasedOn(ctx, folder, where.repo);
  if (unreleased !== null) return unreleasedRefusal(unreleased);
  const of = { repo: place.repo, id: where.repo, store: one.type };
  const by = await rewriterOf(place);
  const bringing = { of, todo, by };
  const rowsFrom = await oldRowsIn(under, todo, { of, by });
  if (!rowsFrom.success) return rowsFrom;
  const put = await configPut(under, one, todo);
  if (!put.success) return put;
  return bringingUp(under, one, { ...bringing, rowsFrom: rowsFrom.data });
};
