import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { rewriterOf, unusable } from "#src/commands/store/migrating/rewriter.ts";
import type { UnderAll } from "#src/commands/store/migrating/under.ts";
import { hadFinished, type KeptRun } from "#src/facts/migrating/migrateKept.ts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import type { RowsOf } from "#src/facts/migrating/workedOut/toHold.ts";
import type { Stands } from "./allStand.ts";
import { type FromBackup, fromBackup, NO_BACKUP, type OlderKept, olderKept } from "./olderLeft.ts";

/** What runs of `facts migrate` that stopped have left, read before any store is (slice-062h, Design 3, its step 1): it changes nothing. */

/** What a run goes on from. */
export interface LeftBefore extends Pick<FromBackup, "rowsFrom"> {
  /** What a run of this dalbo's kept; null where none stopped, or the one that did had finished. */
  readonly kept: KeptRun | null;
  /** The rows an older dalbo's run left of a store: they may be nowhere else. */
  readonly before: readonly RowsOf[];
  /** Who the `migrated` labels are by: the stopped run's runner, so its rows are the same ones. */
  readonly by: Rewriter;
}

/** What this dalbo's stopped run kept: null where it had finished, and only its file was left. */
const ownKept = async ({ ctx, where, set }: UnderAll): Promise<CommandResult<KeptRun | null>> => {
  const left = await ctx.facts.migrateFile.left(where.folder);
  if (left.is === "unusable") return unusable(left);
  return succeeded(left.is === "none" || hadFinished(left.kept, set) ? null : left.kept);
};

/** One that was bringing them to this dalbo's version is gone on with as it began; another's gives its rows, and no runner. */
const isToThis = ({ ctx }: UnderAll, { to }: KeptRun): boolean =>
  to.every(({ version }) => version === ctx.facts.known.at(-1)?.name);

const byOf = (
  under: UnderAll,
  own: KeptRun | null,
  [older]: readonly OlderKept[],
): Promise<Rewriter> => {
  const stopped = own !== null && isToThis(under, own) ? own : older?.kept;
  if (stopped === undefined) return rewriterOf(under.place, null);
  const { runner, migration, labelsBlob } = stopped;
  return Promise.resolve({ runner, migration, labelsBlob });
};

/** What's left of runs that stopped; or a refusal, where what one kept can't be read, or is gone. A backup is asked for only where nothing was kept since. */
export const leftBefore = async (
  under: UnderAll,
  all: readonly Stands[],
): Promise<CommandResult<LeftBefore>> => {
  const own = await ownKept(under);
  if (!own.success) return own;
  const { data: kept } = own;
  const found = await olderKept(under, all);
  if (!found.success) return found;
  const { data: older } = found;
  const by = await byOf(under, kept, older);
  const asked =
    kept === null ? fromBackup(under, all, { by, older }) : Promise.resolve(succeeded(NO_BACKUP));
  const backup = await asked;
  if (!backup.success) return backup;
  const { rows, rowsFrom } = backup.data;
  const before = older.map(({ store, kept: its }): RowsOf => ({ store, rows: its.rows }));
  return succeeded({ kept, before: [...before, ...rows], rowsFrom, by });
};
