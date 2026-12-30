import {
  type Agent,
  type FactId,
  factTypeNameSchema,
  type OldRow,
  type Rewrite,
} from "dalbo-facts";
import type { GoneRow } from "dalbo-store-interface";
import type { ReadsRows, RewritesRows } from "#src/facts/layout/keeping.ts";
import { checkedRowsIn } from "./readOld.ts";
import { type Rewriter, rewriteOld } from "./rewrite.ts";
import type { KeptRewrite } from "./rewriteKept.ts";
import { goneOf, leftOf } from "./stoppedBackup.ts";

/** A store brought up, its older dalbo's rows rewritten, and each old id's new one given: one order for every store (slice-062b, Design 6). */

/** The rows of `old` that are `gone`, each with its kind, whose table it's in. */
const goneFrom = (old: readonly OldRow[], gone: Rewrite["gone"]): readonly GoneRow[] => {
  const ids = new Set(gone);
  return old
    .filter(({ id }) => ids.has(id))
    .map(({ type, id }) => ({ type: factTypeNameSchema.parse(type), id }));
};

/** A store brought up: whose were opened or made, where each author has their own, and each old id's new one. */
export interface BroughtUp extends Pick<Rewrite, "ids"> {
  readonly authors: readonly Agent[];
}

/** Who brings it up; where its old rows are beside its own, where a run stopped, what that run kept, or the backup an older dalbo's made; and what keeps them. */
export interface StoreUp {
  readonly by: Rewriter;
  readonly kept: KeptRewrite | null;
  readonly backup: ReadsRows | null;
  readonly keeps: (kept: KeptRewrite) => Promise<void>;
}

const stoppedRows = ({
  kept,
  backup,
}: Pick<StoreUp, "kept" | "backup">): Promise<readonly OldRow[]> => {
  if (kept !== null) return Promise.resolve(kept.rows);
  return backup === null ? Promise.resolve([]) : checkedRowsIn(backup);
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

/** What's left to do of `rewrite` in the store, all or none in each database. Whoever finishes an older dalbo's run may not be who began it, so a row it labelled isn't labelled again. */
const leftDone = async (
  store: RewritesRows,
  { by, backup }: Pick<StoreUp, "by" | "backup">,
  { rewrite, rows }: ToRewrite,
): Promise<readonly Agent[]> => {
  const file = await checkedRowsIn(store);
  const left = backup === null ? leftById(rewrite, file) : leftOf(rewrite, file);
  const gone = goneFrom(rows, left.gone);
  return gone.length + left.written.length === 0
    ? []
    : store.rewritten({ runner: by.runner, gone, rows: left.written });
};

/**
 * In place, behind the backup the caller made (slice-012c, R8): every row read before the migrations run, since one may drop a table, with a
 * stopped run's; what the rewrite comes of kept before anything is changed (slice-062b, Design 6); then each old row deleted and the rewritten
 * written. What a stopped run did already isn't done again.
 */
export const storeUp = async (store: RewritesRows, up: StoreUp): Promise<BroughtUp> => {
  const stopped = await stoppedRows(up);
  const own = await checkedRowsIn(store);
  const rows = withOwn(stopped, own);
  const rewrite = await rewriteOld(rows, up.by);
  const isToRewrite = rewrite.gone.length > 0;
  if (isToRewrite) await up.keeps({ ...up.by, rows });
  const opened = await store.broughtUp();
  const made = await (isToRewrite ? leftDone(store, up, { rewrite, rows }) : []);
  return { authors: [...opened, ...made], ids: rewrite.ids };
};
