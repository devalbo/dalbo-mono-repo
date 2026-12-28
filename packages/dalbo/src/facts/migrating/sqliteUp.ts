import type { DalboFacts, Rewrite } from "dalbo-facts";
import type { StoreKeeping } from "dalbo-store-interface";
import { sqliteRowsIn } from "./readOld.ts";
import { type Rewriter, rewriteOld } from "./rewrite.ts";
import { leftOf } from "./stoppedBackup.ts";

/** SQLite's store brought up, its older dalbo's rows rewritten, and each old id's new one given. */

/**
 * In place, behind the backup the caller made (slice-012c, R8): every row read before the migrations run, then each old one deleted and
 * the rewritten kept, in one transaction.
 */
const sqliteRewritten = async (
  sqlite: StoreKeeping<DalboFacts>,
  by: Rewriter,
): Promise<Rewrite["ids"]> => {
  const old = await sqliteRowsIn(sqlite);
  const rewrite = await rewriteOld(old, by);
  await sqlite.broughtUp();
  if (rewrite.gone.length > 0) await sqlite.rewritten(rewrite.gone, rewrite.written);
  return rewrite.ids;
};

/**
 * SQLite's rewrite that a stopped run left undone, done from the backup it made (slice-062, Design 6): the file's own old rows may have gone
 * with the table a migration dropped. Done already, there's nothing to write.
 */
const sqliteFinished = async (
  sqlite: StoreKeeping<DalboFacts>,
  backup: StoreKeeping<DalboFacts>,
  by: Rewriter,
): Promise<Rewrite["ids"]> => {
  const old = await sqliteRowsIn(backup);
  const rewrite = await rewriteOld(old, by);
  await sqlite.broughtUp();
  const file = await sqliteRowsIn(sqlite);
  const left = leftOf(rewrite, file);
  if (left.gone.length + left.written.length > 0) await sqlite.rewritten(left.gone, left.written);
  return rewrite.ids;
};

/** The store brought up: its rows from `backup`, where a stopped run left it past its config; else its own. */
export const sqliteUp = (
  sqlite: StoreKeeping<DalboFacts>,
  backup: StoreKeeping<DalboFacts> | null,
  by: Rewriter,
): Promise<Rewrite["ids"]> =>
  backup === null ? sqliteRewritten(sqlite, by) : sqliteFinished(sqlite, backup, by);
