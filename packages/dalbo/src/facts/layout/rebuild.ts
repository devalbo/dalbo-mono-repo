import { existsSync } from "node:fs";
import { cp, mkdir, readFile, rename as renameFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  type Aside,
  type RebuiltStore,
  type Steps,
  stepsOf,
  stepsText,
} from "../migrating/steps.ts";
import { type StoreFolder, STORE_FILES } from "../storeWhere.ts";
import { asideFor, type BackupOf, type BackupPath, backupPathSchema } from "./backup.ts";

/**
 * A rebuild's folder and its moves (slice-003a2a, implementation 5): `dalbo-store-migrating/`
 * beside the stores, holding `old.zip`, `new.zip`, `review.md` and `steps.json`; and the moves that
 * put the old store aside in `backups/` and the new one, built in `dalbo-store-importing/`, in its
 * place. Each move is made only when it's left to make, so a second run after a stop makes the
 * moves that are left (M4).
 */

export const MIGRATING = "dalbo-store-migrating";
const FILES = { old: "old.zip", new: "new.zip", review: "review.md", steps: "steps.json" } as const;

/** What the first run writes, whole. */
export interface Made {
  readonly oldZip: Uint8Array;
  readonly newZip: Uint8Array;
  readonly review: string;
  readonly steps: Steps;
}

/** The two zips a first run left: what the second checks against and builds from. */
export interface Zips {
  readonly oldZip: Uint8Array;
  readonly newZip: Uint8Array;
}

/** A store folder's rebuild: its files read and written, its moves made, and the folder removed. */
export interface Rebuilding {
  /** Where the files are, for a person to read `review.md`. */
  readonly at: string;
  /** `steps.json`, or null when there's no rebuild under way, or its steps can't be read. */
  readonly steps: () => Promise<Steps | null>;
  /** The two zips, or null when either isn't there. */
  readonly zips: () => Promise<Zips | null>;
  /** The four files, written new, any a run before made replaced. */
  readonly write: (made: Made) => Promise<void>;
  readonly writeSteps: (steps: Steps) => Promise<void>;
  /** Where a store's old one goes in `backups/`: a backup's name, free from `now` on, not yet made. */
  readonly aside: (of: BackupOf, now: number) => BackupPath;
  /**
   * A store's old files aside in its folder in `backups/`, beside a copy of the config and both
   * zips; then the new one, built in `dalbo-store-importing/`, in their place. Each move made only
   * if it's left.
   */
  readonly moves: (aside: Aside) => Promise<void>;
  /** The rebuild's folder, and what's left of a build, deleted: the last store is done. */
  readonly remove: () => Promise<void>;
}

/** A store's own files, the main one last, so it's the last of the old store to go. */
const OWN: Readonly<Record<RebuiltStore, readonly string[]>> = {
  sqlite: [`${STORE_FILES.sqlite}-wal`, `${STORE_FILES.sqlite}-shm`, STORE_FILES.sqlite],
  evolu: [STORE_FILES.evolu],
};

/** The way a file is renamed: Node's, or a test's that fails when it's told to. */
export type Rename = (from: string, to: string) => Promise<void>;

const readIfThere = async (path: string): Promise<Uint8Array | null> =>
  existsSync(path) ? new Uint8Array(await readFile(path)) : null;

/** A file copied, its mode and times kept, unless it's gone or copied already. */
const copied = async (from: string, to: string): Promise<void> => {
  if (existsSync(from) && !existsSync(to)) await cp(from, to, { preserveTimestamps: true });
};

/** A folder's rebuild, its files renamed by `rename`. */
export const rebuildingIn = (folder: StoreFolder, rename: Rename = renameFile): Rebuilding => {
  const at = join(folder, MIGRATING);
  const importing = join(folder, STORE_FILES.importing);
  const moved = async (from: string, to: string): Promise<void> => {
    if (existsSync(from) && !existsSync(to)) await rename(from, to);
  };
  return {
    at,
    steps: async () => {
      const text = await readIfThere(join(at, FILES.steps));
      return text === null ? null : stepsOf(new TextDecoder().decode(text));
    },
    zips: async () => {
      const [oldZip, newZip] = [
        await readIfThere(join(at, FILES.old)),
        await readIfThere(join(at, FILES.new)),
      ];
      return oldZip === null || newZip === null ? null : { oldZip, newZip };
    },
    write: async ({ oldZip, newZip, review, steps }) => {
      await rm(at, { recursive: true, force: true });
      await mkdir(at, { recursive: true });
      await writeFile(join(at, FILES.old), oldZip);
      await writeFile(join(at, FILES.new), newZip);
      await writeFile(join(at, FILES.review), review);
      await writeFile(join(at, FILES.steps), stepsText(steps));
    },
    writeSteps: (steps) => writeFile(join(at, FILES.steps), stepsText(steps)),
    aside: (of, now) => asideFor(folder, of, now),
    moves: async ({ store, aside: path }) => {
      const aside = backupPathSchema.parse(path);
      await mkdir(aside, { recursive: true });
      await copied(join(folder, STORE_FILES.config), join(aside, STORE_FILES.config));
      await copied(join(at, FILES.old), join(aside, FILES.old));
      await copied(join(at, FILES.new), join(aside, FILES.new));
      for (const name of OWN[store]) await moved(join(folder, name), join(aside, name));
      for (const name of OWN[store]) await moved(join(importing, name), join(folder, name));
      await rm(importing, { recursive: true, force: true });
    },
    // steps.json first: its going is the one moment the migration is done, so a stop in the rest of
    // the removal leaves no store partway (slice-022a, A14; F1, a loop between --reviewed and the first run)
    remove: async () => {
      await rm(join(at, FILES.steps), { force: true });
      await rm(at, { recursive: true, force: true });
    },
  };
};
