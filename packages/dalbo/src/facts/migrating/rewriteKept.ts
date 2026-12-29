import {
  type DatabaseStore,
  type FilePath,
  type FileText,
  fileTextSchema,
  type OldRow,
  type StoreFolder,
  whyOf,
} from "dalbo-facts";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Migration } from "dalbo-store-interface";
import { z } from "zod";
import type { Rewriter } from "./rewrite.ts";
import { type RewriteKept, rewriteKeptSchema } from "./rewriteKept.contract.ts";

/** What a rewrite of old rows is worked out from, kept in the store's folder while it's done, so a run that stops is finished to the same end (slice-062b, Design 6). */

/** What a rewrite comes of: who ran it, for which migration, and every row there was. */
export interface KeptRewrite extends Rewriter {
  readonly rows: readonly OldRow[];
}

/** What a run that stopped left: nothing, what its rewrite came of, or a file that can't be gone by, and why. */
export type RewriteLeft =
  | { readonly is: "none" }
  | { readonly is: "left"; readonly kept: KeptRewrite }
  | { readonly is: "unusable"; readonly file: FilePath; readonly why: ShownWords };

/** Where it's kept, a file a store: `facts migrate` alone asks, under the folder's lock. */
export interface RewriteFiles {
  /** What a run that stopped left, looked for before the store's version is judged. */
  readonly left: (folder: StoreFolder, store: DatabaseStore) => Promise<RewriteLeft>;
  /** Written whole, on the disk, before any row is changed. */
  readonly keep: (folder: StoreFolder, store: DatabaseStore, kept: KeptRewrite) => Promise<void>;
  /** Taken away, once the config is written. */
  readonly forget: (folder: StoreFolder, store: DatabaseStore) => Promise<void>;
}

/** Why what was read isn't this store's, or is of a migration this dalbo hasn't; null where it can be gone by. */
const whyNot = (
  { store, migration }: Pick<RewriteKept, "store" | "migration">,
  of: DatabaseStore,
  known: readonly Migration[],
): ShownWords | null => {
  if (store !== of) return shownWords(`it's for ${store}, and its name says ${of}`);
  if (known.some(({ name }) => name === migration)) return null;
  return shownWords(`it's for ${migration}, which this dalbo doesn't have`);
};

/** What `text`, a file kept for `store`, says; or why it can't be gone by. */
export const keptFrom = (
  text: FileText,
  store: DatabaseStore,
  known: readonly Migration[],
): KeptRewrite | ShownWords => {
  try {
    const read = rewriteKeptSchema.safeParse(JSON.parse(text));
    if (!read.success) return shownWords(z.prettifyError(read.error));
    const { format: _format, store: of, ...kept } = read.data;
    return whyNot({ store: of, migration: kept.migration }, store, known) ?? kept;
  } catch (error) {
    return shownWords(whyOf(error));
  }
};

/** The file's text for `kept`. */
export const keptText = (store: DatabaseStore, kept: KeptRewrite): FileText => {
  const { runner, migration, labelsBlob, rows } = kept;
  const all = rewriteKeptSchema.parse({ format: 1, store, runner, migration, labelsBlob, rows });
  return fileTextSchema.parse(JSON.stringify(all));
};
