import type { Backups, BackupOf, BackupPath } from "../facts/layout/backup.ts";
import type { Migration, StoreConfig } from "../facts/layout/config.ts";
import type { Filling, Importing } from "../facts/layout/make.ts";
import type { Rebuilding } from "../facts/layout/rebuild.ts";
import type { Kept } from "../facts/layout/setUp.ts";
import type { OldRows } from "../facts/migrating/classify.ts";
import type { RebuiltStore } from "../facts/migrating/steps.ts";
import type { StoreSeen } from "../facts/layout/version.ts";
import type { Agent } from "../facts/sliceSchema.ts";
import type { StoreFolder } from "../facts/storeWhere.ts";

/**
 * The store folder's part of `Facts` (slice-003a2c): what's in it, its lock, a store made, filled,
 * backed up and brought up, and its config written. Only `init`, `facts copy`, `facts migrate` and
 * `facts import` change a folder; every other command only looks.
 */
export interface FolderPorts {
  /** This dalbo's migrations, by name and hash: what a store's version is judged against. */
  readonly known: readonly Migration[];
  /** What's in a store folder, read changing nothing in it (slice-003a2c, Design 1). */
  readonly look: (folder: StoreFolder) => Promise<StoreSeen>;
  /**
   * Runs `body` holding the folder's lock, dalbo's one writer's (implementation, choice 2); not
   * held when another dalbo kept it past the wait.
   */
  readonly holdingLock: <R>(
    folder: StoreFolder,
    body: () => Promise<R>,
    waitMs?: number,
  ) => Promise<{ readonly held: true; readonly value: R } | { readonly held: false }>;
  /** Makes a store whole in `folder`, then closes it: `dalbo init`'s alone (choice 3). */
  readonly make: (folder: StoreFolder, store: Kept, author: Agent) => Promise<void>;
  /** A lost SQLite file filled apart, then put in its place: `facts copy`'s (choice 9). */
  readonly fillSqlite: (folder: StoreFolder) => Promise<Filling>;
  /** A store built apart by `facts import`, then put in place, or dropped (slice-003a2d). */
  readonly importing: (folder: StoreFolder) => Promise<Importing>;
  /** Writes the folder's config whole, renamed over the old (choice 10). */
  readonly writeConfig: (folder: StoreFolder, config: StoreConfig) => Promise<void>;
  /** One store backed up under `backups/` beside the folder, `-partial` until whole (choice 8). */
  readonly backUp: (folder: StoreFolder, of: BackupOf, now: number) => Promise<BackupPath>;
  /** This repo's backups of one store: whole ones oldest first, and any left partway. */
  readonly backups: (folder: StoreFolder, of: BackupOf) => Promise<Backups>;
  /**
   * One store brought up to this dalbo's version (Design 2, its 4 and 5): SQLite's migrations run;
   * each author's Evolu database opened and one fact type listed. Evolu's authors, SQLite's none.
   */
  readonly bringUp: (folder: StoreFolder, store: "sqlite" | "evolu") => Promise<readonly Agent[]>;
  /**
   * A version-1 store's rows, for its rebuild (slice-003a2a, implementation 5), changing none of
   * its bytes: SQLite's from a copy; Evolu's, every author's database together.
   */
  readonly readOld: (folder: StoreFolder, store: RebuiltStore) => Promise<OldRows>;
  /** The folder's rebuild: its files beside the stores, and the moves (implementation 5). */
  readonly rebuilding: (folder: StoreFolder) => Rebuilding;
}
