import { type DatabaseStore, storeFolderSchema } from "dalbo-facts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { tried } from "#src/commands/store/migrating/broughtUpBy.ts";
import { keptIn } from "#src/commands/store/migrating/rewriter.ts";
import { oldRowsIn } from "#src/commands/store/migrating/rowsLost.ts";
import type { OneStore, UnderAll } from "#src/commands/store/migrating/under.ts";
import type { Backup } from "#src/facts/layout/backup.ts";
import type { KeptRewrite } from "#src/facts/migrating/rewriteKept.ts";
import type { RowsOf } from "#src/facts/migrating/workedOut/toHold.ts";
import type { Stands } from "./allStand.ts";

/** What an older dalbo's `facts migrate` left where it stopped, a store at a time: its own file, or only its backup (slice-062h, Design 3). */

/** What it kept of one store. */
export interface OlderKept {
  readonly store: DatabaseStore;
  readonly kept: KeptRewrite;
}

/** A store that an older dalbo brought up in place, and what's to be done to it. */
interface InPlace extends Pick<Stands, "bringUp"> {
  readonly entry: OneStore;
}

/** Those of them that are backed up, and that an older dalbo kept a file of. */
export const inPlaceOf = (all: readonly Stands[]): readonly InPlace[] =>
  all.flatMap(({ entry, bringUp }) =>
    entry.type === "sqlite" || entry.type === "evolu" ? [{ entry, bringUp }] : [],
  );

/** What each store's run kept. */
export const olderKept = async (
  under: UnderAll,
  all: readonly Stands[],
): Promise<CommandResult<readonly OlderKept[]>> => {
  const found = new Set<OlderKept>();
  for (const { entry } of inPlaceOf(all)) {
    const left = await keptIn(under, entry);
    if (!left.success) return left;
    if (left.data !== null) found.add({ store: entry.type, kept: left.data });
  }
  return succeeded([...found]);
};

/** The rows of a backup, and which it is; no rows, and null, where none is needed. */
export interface FromBackup {
  readonly rows: readonly RowsOf[];
  readonly rowsFrom: Backup | null;
}
export const NO_BACKUP: FromBackup = { rows: [], rowsFrom: null };

/** A backup's rows, read as any store's of its kind are. */
const rowsIn = (
  { ctx, hold: held }: UnderAll,
  store: DatabaseStore,
  { path }: Backup,
): Promise<readonly RowsOf[]> => {
  const folder = storeFolderSchema.parse(path);
  const stores = ctx.facts.storesToMigrate({ folder, holds: [store], jsonRoot: null, held });
  return Promise.all(
    stores.map(async (one): Promise<RowsOf> => {
      const rows = await one.rowsFound();
      return { store, rows };
    }),
  );
};

/** Whose run finishes it, and what the stopped one kept. */
interface FinishedBy {
  readonly by: Omit<KeptRewrite, "rows">;
  readonly older: readonly OlderKept[];
}

const backupOfOne = async (
  under: UnderAll,
  { entry: { type: store }, bringUp }: InPlace,
  { by, older }: FinishedBy,
): Promise<CommandResult<FromBackup>> => {
  if (bringUp === null) return succeeded(NO_BACKUP);
  const of = { repo: under.place.repo, id: under.where.repo, store };
  const kept = older.find((each) => each.store === store)?.kept ?? null;
  const found = await oldRowsIn(under, bringUp, { of, by, kept });
  if (!found.success) return found;
  const { data: rowsFrom } = found;
  if (rowsFrom === null) return succeeded(NO_BACKUP);
  return tried("the backup a stopped run left", null, async () => {
    const rows = await rowsIn(under, store, rowsFrom);
    return { rows, rowsFrom };
  });
};

/** The rows of the backup of a run that stopped past a store's config and kept nothing else; refused where that's gone. */
export const fromBackup = async (
  under: UnderAll,
  all: readonly Stands[],
  finished: FinishedBy,
): Promise<CommandResult<FromBackup>> => {
  for (const one of inPlaceOf(all)) {
    const found = await backupOfOne(under, one, finished);
    if (!found.success || found.data.rowsFrom !== null) return found;
  }
  return succeeded(NO_BACKUP);
};
