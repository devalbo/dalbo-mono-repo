import type { FactId } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import type { Manifest } from "#src/facts/export/manifest.ts";
import type { ZipName } from "#src/facts/export/zip.ts";
import { REWRITES } from "#src/facts/migrating/steps.ts";
import type { Place } from "#src/commands/storeAccess.ts";
import {
  olderRowsOf,
  rowsOf,
  type RowsRead,
  type ZipRows,
} from "#src/commands/store/importRows.ts";
import { rewriterOf } from "#src/commands/store/migrating/rewriter.ts";

/**
 * A zip read: its manifest, its rows, and the files the store built from them is to export: the
 * zip's own, or for an older dalbo's, its rows rewritten's; and each old id's new one.
 */
export interface ZipRead {
  readonly manifest: Manifest;
  readonly rows: ZipRows;
  readonly files: ReadonlyMap<ZipName, Uint8Array>;
  readonly ids: ReadonlyMap<FactId, FactId>;
}

/**
 * The zip's rows, by the version it was exported at: slice-012c's or later, read as they are, since
 * no migration after it changes a row, only what one may say (slice-033a's); the one before it, read
 * with its kinds and rewritten (slice-012c, R8; round 7, 24: "Rewrite on import"); null for any older.
 */
export const rowsAt = async (
  ctx: Context,
  place: Place,
  checked: Pick<ZipRead, "manifest" | "files">,
): Promise<RowsRead | null> => {
  const known = ctx.facts.known.map(({ name }) => name);
  const [at, rewrites] = [known.indexOf(checked.manifest.version.name), known.indexOf(REWRITES)];
  if (at === known.length - 1) return rowsOf(checked.files);
  if (rewrites === -1 || at < rewrites - 1) return null;
  if (at >= rewrites) return rowsOf(checked.files);
  const rewriter = await rewriterOf(place, null);
  return olderRowsOf(checked.files, rewriter);
};
