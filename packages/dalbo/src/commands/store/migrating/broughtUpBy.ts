import { shownWords } from "dalbo-brands";
import { type Backup, type BackupPath, type Backups } from "#src/facts/layout/backup.ts";
import { StoreUnreadableError } from "dalbo-store-interface";
import type { WhoseRun } from "#src/facts/migrating/stoppedBackup.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { migrateFailed } from "#src/commands/store/refusing/rebuildRefusals.ts";
import type { OneStore } from "#src/commands/store/rebuilding.ts";
import type { BringUp } from "./standing.ts";
import { broughtUp, type MigrateSaid, type Under } from "./under.ts";

/** A store backed up, brought up and its version written in the config, each step's failure named (slice-003a2c, Design 2). */

type Step = Parameters<typeof migrateFailed>[0];

/** What a store's bringing up is called, where it isn't said whose failed. */
const STEP_OF: Readonly<Record<OneStore["type"], Step>> = {
  sqlite: shownWords("sqlite's migrations"),
  evolu: shownWords("evolu's databases"),
};

/** Whose part of a store it was that couldn't be read or made, where each author has their own; null for everybody's. */
const whoseOf = ({ store, failed }: StoreUnreadableError): Step | null =>
  failed.is === "folder" || failed.author === null
    ? null
    : shownWords(`${store}, for ${failed.author}`);

/** What `run` gives, or `step` refused as failed, naming the author whose Evolu database it was; `backup` holds the store as it was. */
export const tried = async <T>(
  step: Step,
  backup: BackupPath | null,
  run: () => Promise<T>,
): Promise<CommandResult<T>> => {
  try {
    const done = await run();
    return succeeded(done);
  } catch (error) {
    const whose = error instanceof StoreUnreadableError ? whoseOf(error) : null;
    return migrateFailed(whose ?? step, error, backup);
  }
};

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
interface Bringing extends WhoseRun {
  readonly todo: BringUp;
  readonly rowsFrom: Backup | null;
}

/** Backed up, brought up and the config written, each step's failure named (Design 2, 2 to 6). */
export const bringingUp = async (
  under: Under,
  entry: OneStore,
  { of, todo, by, kept, rowsFrom }: Bringing,
): Promise<CommandResult<MigrateSaid>> => {
  const { ctx, set } = under;
  const { folder } = under.where;
  const backedUp = await tried("backing up", null, () => ctx.facts.backUp(folder, of, ctx.now()));
  if (!backedUp.success) return backedUp;
  const { data: backup } = backedUp;
  const bringing = await tried(STEP_OF[entry.type], backup, () =>
    ctx.facts.bringUp(folder, entry.type, { by, kept, rowsFrom: rowsFrom?.path ?? null }),
  );
  if (!bringing.success) return bringing;
  const { data: up } = bringing;
  const written = await tried("the config", backup, () =>
    ctx.facts.writeConfig(folder, broughtUp(set, entry, under)),
  );
  if (!written.success) return written;
  await ctx.facts.rewriteFiles.forget(folder, entry.type);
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
