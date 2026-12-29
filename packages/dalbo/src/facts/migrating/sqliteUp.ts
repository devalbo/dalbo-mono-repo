import { type FactId, factTypeNameSchema, type OldRow, type Rewrite } from "dalbo-facts";
import type { GoneRow } from "dalbo-store-interface";
import type { ListKeeping } from "#src/facts/layout/keeping.ts";
import { sqliteRowsIn } from "./readOld.ts";
import { type Rewriter, rewriteOld } from "./rewrite.ts";
import type { KeptRewrite } from "./rewriteKept.ts";
import { goneOf, leftOf } from "./stoppedBackup.ts";

/** SQLite's store brought up, its older dalbo's rows rewritten, and each old id's new one given. */

/** The rows of `old` that are `gone`, each with its kind, whose table it's in. */
const goneFrom = (old: readonly OldRow[], gone: Rewrite["gone"]): readonly GoneRow[] => {
  const ids = new Set(gone);
  return old
    .filter(({ id }) => ids.has(id))
    .map(({ type, id }) => ({ type: factTypeNameSchema.parse(type), id }));
};

/** Who brings it up; where its old rows are beside its own, where a run stopped, what that run kept, or the backup an older dalbo's made; and what keeps them. */
export interface SqliteUp {
  readonly by: Rewriter;
  readonly kept: KeptRewrite | null;
  readonly backup: ListKeeping | null;
  readonly keeps: (kept: KeptRewrite) => Promise<void>;
}

const stoppedRows = ({
  kept,
  backup,
}: Pick<SqliteUp, "kept" | "backup">): Promise<readonly OldRow[]> => {
  if (kept !== null) return Promise.resolve(kept.rows);
  return backup === null ? Promise.resolve([]) : sqliteRowsIn(backup);
};

/** The stopped run's rows, and each the store has beside them. One in both is the stopped run's: a migration takes a column out and leaves the row its id. */
const withOwn = (stopped: readonly OldRow[], own: readonly OldRow[]): readonly OldRow[] => {
  const ids = new Set(stopped.map(({ id }) => id));
  return [...stopped, ...own.filter(({ id }) => !ids.has(id))];
};

/** What the file hasn't got of a rewrite, and what it still has that goes: its own ids say, since the same rows give the same ones. */
const leftById = (rewrite: Rewrite, file: readonly OldRow[]): ReturnType<typeof leftOf> => {
  const held = new Set<FactId>(file.map(({ id }) => id));
  return {
    gone: goneOf(rewrite, held),
    written: rewrite.written.filter(({ id }) => !held.has(id)),
  };
};

/** A rewrite, and the rows it was worked out from. */
interface ToRewrite extends Pick<KeptRewrite, "rows"> {
  readonly rewrite: Rewrite;
}

/** What's left to do of `rewrite` in the file, done in one transaction. Whoever finishes an older dalbo's run may not be who began it, so a row it labelled isn't labelled again. */
const leftDone = async (
  sqlite: ListKeeping,
  { by, backup }: Pick<SqliteUp, "by" | "backup">,
  { rewrite, rows }: ToRewrite,
): Promise<void> => {
  const file = await sqliteRowsIn(sqlite);
  const left = backup === null ? leftById(rewrite, file) : leftOf(rewrite, file);
  const gone = goneFrom(rows, left.gone);
  if (gone.length + left.written.length > 0)
    await sqlite.rewritten({ runner: by.runner, gone, rows: left.written });
};

/**
 * In place, behind the backup the caller made (slice-012c, R8): every row read before the migrations run, since one may drop a table, with a
 * stopped run's; what the rewrite comes of kept before anything is changed (slice-062b, Design 6); then each old row deleted and the rewritten
 * written. What a stopped run did already isn't done again.
 */
export const sqliteUp = async (sqlite: ListKeeping, up: SqliteUp): Promise<Rewrite["ids"]> => {
  const stopped = await stoppedRows(up);
  const own = await sqliteRowsIn(sqlite);
  const rows = withOwn(stopped, own);
  const rewrite = await rewriteOld(rows, up.by);
  const isToRewrite = rewrite.gone.length > 0;
  if (isToRewrite) await up.keeps({ ...up.by, rows });
  await sqlite.broughtUp();
  if (isToRewrite) await leftDone(sqlite, up, { rewrite, rows });
  return rewrite.ids;
};
