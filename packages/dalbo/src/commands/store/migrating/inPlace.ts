import { shownWords } from "dalbo-brands";
import {
  type Backup,
  type BackupOf,
  type BackupPath,
  type Backups,
} from "#src/facts/layout/backup.ts";
import type { BroughtUp } from "#src/facts/layout/bringUp.ts";
import { EvoluBringUpFailed } from "#src/facts/layout/bringUpFailed.ts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { refused } from "#src/commands/store/judged.ts";
import { migrateFailed } from "#src/commands/store/rebuildRefusals.ts";
import type { OneStore } from "#src/commands/store/rebuilding.ts";
import { unreleasedRefusal } from "#src/commands/store/refusals.ts";
import { unreleasedOn } from "./released.ts";
import { rewriterOf } from "./rewriter.ts";
import { rowsLost } from "./rowsLost.ts";
import { type BringUp, standingOf } from "./standing.ts";
import { atVersion, broughtUp, type MigrateSaid, type Under } from "./under.ts";

/** `facts migrate` in place, one store a run (slice-003a2c, Design 2): backed up, brought up, and its version written in the config last. */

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

/** What a run is given of its store: whose backups, what's to do, who does it, and the backup its old rows are in. */
interface Bringing {
  readonly of: BackupOf;
  readonly todo: BringUp;
  readonly by: Rewriter;
  readonly rowsFrom: Backup | null;
}

/** Backed up, brought up and the config written, each step's failure named (Design 2, 2 to 6). */
const bringingUp = async (
  under: Under,
  entry: OneStore,
  { of, todo, by, rowsFrom }: Bringing,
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
    up = await ctx.facts.bringUp(folder, entry.type, { by, rowsFrom: rowsFrom?.path ?? null });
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
  const before = rowsFrom === null ? stoppedRun(backups, backup, entry) : null;
  return succeeded({
    folder,
    store: entry.type,
    done: {
      is: "brought-up",
      backup,
      added: todo.missing,
      authors: up.authors,
      ids: up.ids,
      backups,
      before,
      rowsFrom,
      repo: of.repo,
    },
  });
};

/** An old file put back is behind its config: the config put to it before anything else, so a stop from here leaves what every stop leaves (slice-062, Design 5). */
const configPut = async (
  { ctx, set, where }: Under,
  entry: OneStore,
  { configFirst }: BringUp,
): Promise<CommandResult<null>> => {
  if (configFirst === null) return succeeded(null);
  try {
    await ctx.facts.writeConfig(where.folder, atVersion(set, entry, configFirst));
    return succeeded(null);
  } catch (error) {
    return migrateFailed("the config", error, null);
  }
};

/** The backup a stopped run made, where the file is past its config: refused where it isn't there, since the old rows may be gone (slice-062, Design 6). */
const oldRowsIn = async (
  under: Under,
  { of, todo, by }: Omit<Bringing, "rowsFrom">,
): Promise<CommandResult<Backup | null>> => {
  if (todo.rowsFrom === "the-file") return succeeded(null);
  const { ctx, where } = under;
  const { backupAt: at } = todo.rowsFrom;
  let backup: Backup | null;
  try {
    backup = await ctx.facts.stoppedBackup(where.folder, { of, at, by });
  } catch (error) {
    return migrateFailed("the backup a stopped run left", error, null);
  }
  return backup === null ? rowsLost(under, todo, at) : succeeded(backup);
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
  const bringing = { of, todo, by: await rewriterOf(place) };
  const rowsFrom = await oldRowsIn(under, bringing);
  if (!rowsFrom.success) return rowsFrom;
  const put = await configPut(under, one, todo);
  if (!put.success) return put;
  return bringingUp(under, one, { ...bringing, rowsFrom: rowsFrom.data });
};
