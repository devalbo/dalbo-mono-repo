import type { Agent, FactId, JSONL_FS, LockHold, StoreFolder } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import type { Backup, BackupPath, Backups } from "#src/facts/layout/backup.ts";
import type { Migration, MigrationName } from "dalbo-store-interface";
import type { StoreConfig, StoreEntry } from "#src/facts/layout/config.ts";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import type { Place } from "#src/commands/storeAccess.ts";
import type { JudgedWhere } from "#src/commands/store/judged.ts";

/** What a run of `facts migrate` is given, what it did, and what each way of it shares (slice-003a2c, Design 2). */

/** What `facts migrate` did, for the CLI to say (Design 2). */
export interface MigrateSaid {
  readonly folder: StoreFolder;
  readonly store: "sqlite" | "evolu" | typeof JSONL_FS;
  readonly done:
    | { readonly is: "current" }
    /**
     * The JSON store's: every row read, its old rows rewritten, each old id's new one (R8), its
     * config's claim moved, nothing backed up.
     */
    | {
        readonly is: "read";
        readonly added: readonly MigrationName[];
        readonly ids: ReadonlyMap<FactId, FactId>;
      }
    | {
        readonly is: "brought-up";
        readonly backup: BackupPath;
        readonly added: readonly MigrationName[];
        readonly authors: readonly Agent[];
        /** Each old row's new id, its older dalbo's rows rewritten (slice-012c, R8). */
        readonly ids: ReadonlyMap<FactId, FactId>;
        readonly backups: Backups;
        /** A whole backup a stopped run left: the store as it was before, the one to keep. */
        readonly before: BackupPath | null;
        /** The backup its old rows were taken from, where a stopped run left SQLite's file past its config (slice-062, Design 6). */
        readonly rowsFrom: Backup | null;
        /** The repo's name, as its backups are named. */
        readonly repo: Place["repo"];
      };
}

/** A store that's brought up in place, backed up first: SQLite's or Evolu's. */
export type OneStore = Extract<StoreEntry, { readonly type: "sqlite" | "evolu" }>;

/** A store of the folder's, each kept by itself: any entry but the one that puts them together. */
export type HeldEntry = Exclude<StoreEntry, { readonly type: "parity" }>;

/** What every run is given: who, where, the folder as seen, its config, and the store named. */
export interface Under {
  readonly ctx: Context;
  readonly place: Place;
  readonly where: JudgedWhere;
  readonly seen: StoreSeen;
  readonly set: StoreConfig;
  readonly entry: StoreConfig["stores"][number];
  /** The folder's lock, had for all of it. */
  readonly hold: LockHold;
}

/** The same, of every store at once. */
export type UnderAll = Omit<Under, "entry">;

/** The config with `entry` alone at `version`: SQLite's, put to an old file's own before anything else (slice-062, Design 5). */
export const atVersion = (
  config: StoreConfig,
  entry: StoreEntry,
  version: Migration | undefined,
): StoreConfig => ({
  ...config,
  stores: config.stores.map((each) =>
    each.id === entry.id && each.type !== "parity" && version !== undefined
      ? { ...each, version }
      : each,
  ),
});

/**
 * The config with `entry` at this dalbo's newest migration, and the repo's name as it is now, since a
 * repo may be renamed (V38): written last (Design 2, its 6). One made for no repo stays so.
 */
export const broughtUp = (
  config: StoreConfig,
  entry: StoreEntry,
  { ctx, place }: Pick<Under, "ctx" | "place">,
): StoreConfig => ({
  ...atVersion(config, entry, ctx.facts.known.at(-1)),
  repo: config.repo === null ? null : { ...config.repo, name: place.repo },
});
