import { factTypeNameSchema, type OldRow, type Rewrite } from "dalbo-facts";
import type { GoneRow } from "dalbo-store-interface";
import type { ListKeeping } from "#src/facts/layout/keeping.ts";
import { sqliteRowsIn } from "./readOld.ts";
import { type Rewriter, rewriteOld } from "./rewrite.ts";
import { leftOf } from "./stoppedBackup.ts";

/** SQLite's store brought up, its older dalbo's rows rewritten, and each old id's new one given. */

/** The rows of `old` that are `gone`, each with its kind, whose table it's in. */
const goneFrom = (old: readonly OldRow[], gone: Rewrite["gone"]): readonly GoneRow[] => {
  const ids = new Set(gone);
  return old
    .filter(({ id }) => ids.has(id))
    .map(({ type, id }) => ({ type: factTypeNameSchema.parse(type), id }));
};

/**
 * In place, behind the backup the caller made (slice-012c, R8): every row read before the migrations run, then each old one deleted and
 * the rewritten kept, in one transaction.
 */
const sqliteRewritten = async (sqlite: ListKeeping, by: Rewriter): Promise<Rewrite["ids"]> => {
  const old = await sqliteRowsIn(sqlite);
  const rewrite = await rewriteOld(old, by);
  await sqlite.broughtUp();
  const { runner } = by;
  const gone = goneFrom(old, rewrite.gone);
  if (gone.length > 0) await sqlite.rewritten({ runner, gone, rows: rewrite.written });
  return rewrite.ids;
};

/**
 * SQLite's rewrite that a stopped run left undone, done from the backup it made (slice-062, Design 6): the file's own old rows may have gone
 * with the table a migration dropped. Done already, there's nothing to write.
 */
const sqliteFinished = async (
  sqlite: ListKeeping,
  backup: ListKeeping,
  by: Rewriter,
): Promise<Rewrite["ids"]> => {
  const old = await sqliteRowsIn(backup);
  const rewrite = await rewriteOld(old, by);
  await sqlite.broughtUp();
  const file = await sqliteRowsIn(sqlite);
  const left = leftOf(rewrite, file);
  const { runner } = by;
  const gone = goneFrom(old, left.gone);
  if (gone.length + left.written.length > 0)
    await sqlite.rewritten({ runner, gone, rows: left.written });
  return rewrite.ids;
};

/** The store brought up: its rows from `backup`, where a stopped run left it past its config; else its own. */
export const sqliteUp = (
  sqlite: ListKeeping,
  backup: ListKeeping | null,
  by: Rewriter,
): Promise<Rewrite["ids"]> =>
  backup === null ? sqliteRewritten(sqlite, by) : sqliteFinished(sqlite, backup, by);
