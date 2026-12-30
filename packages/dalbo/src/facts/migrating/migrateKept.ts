import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type FilePath,
  type FileText,
  fileTextSchema,
  type HeldStore,
  type OldRow,
  type StoreFolder,
  whyOf,
} from "dalbo-facts";
import type { Migration } from "dalbo-store-interface";
import { z } from "zod";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import { type MigrateKept, migrateKeptSchema } from "./migrateKept.contract.ts";

/** What a run of `facts migrate` brings every store to, kept while it's done, so that one that's stopped is only run again (slice-062h, Design 3). */

/** A row as it was found, and the stores that had it: `RowFound`, its fields as every row's are here. */
export interface Found {
  readonly row: OldRow;
  readonly in: readonly HeldStore[];
}

/** What's kept, as it's gone by here. */
export interface KeptRun extends Omit<MigrateKept, "format" | "rows"> {
  readonly rows: readonly Found[];
}

/** What a run that stopped left: nothing, what it was bringing the stores to, or a file that can't be gone by, and why. */
export type MigrateLeft =
  | { readonly is: "none" }
  | { readonly is: "left"; readonly kept: KeptRun }
  | { readonly is: "unusable"; readonly file: FilePath; readonly why: ShownWords };

/** Where it's kept, one file for all the stores: `facts migrate` alone asks, under the folder's lock. */
export interface MigrateFile {
  readonly left: (folder: StoreFolder) => Promise<MigrateLeft>;
  /** Written whole, on the disk, before any store is changed. */
  readonly keep: (folder: StoreFolder, kept: KeptRun) => Promise<void>;
  /** Taken away last of all. */
  readonly forget: (folder: StoreFolder) => Promise<void>;
}

/** A migration that `text` names and this dalbo hasn't: a later dalbo's run left it, and is to finish it. */
const unknownIn = (
  { migration, to }: Pick<KeptRun, "migration" | "to">,
  known: readonly Migration[],
): ShownWords | null => {
  const later = [migration, ...to.map(({ version }) => version)].find((each) =>
    known.every(({ name }) => name !== each),
  );
  return later === undefined
    ? null
    : shownWords(`it's for ${later}, which this dalbo doesn't have`);
};

/** What `text` says; or why it can't be gone by. */
export const migrateKeptFrom = (
  text: FileText,
  known: readonly Migration[],
): KeptRun | ShownWords => {
  try {
    const read = migrateKeptSchema.safeParse(JSON.parse(text));
    if (!read.success) return shownWords(z.prettifyError(read.error));
    const { format: _format, ...kept } = read.data;
    return unknownIn(kept, known) ?? kept;
  } catch (error) {
    return shownWords(whyOf(error));
  }
};

export const migrateKeptText = (kept: KeptRun): FileText =>
  fileTextSchema.parse(JSON.stringify(migrateKeptSchema.parse({ format: 1, ...kept })));

/** Whether the run that kept it had finished: every store that it names, and the config has yet, is at the version it was brought to. */
export const hadFinished = ({ to }: Pick<KeptRun, "to">, { stores }: StoreConfig): boolean =>
  stores.every((entry) => {
    const brought = to.find(({ store }) => store === entry.type);
    return (
      entry.type === "parity" || brought === undefined || brought.version === entry.version.name
    );
  });
