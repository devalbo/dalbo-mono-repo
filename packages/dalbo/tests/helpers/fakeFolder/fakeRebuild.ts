import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import type { FakeLayoutOptions } from "#tests/helpers/fakeLayout.ts";
import { filePathSchema, type MeasureValue, measureValueSchema } from "dalbo-facts";
import type { Facts } from "#src/adapters/folderPorts.ts";
import {
  backupPathSchema,
  type BackupOf,
  type Backups,
  backupTimeSchema,
} from "#src/facts/layout/backup.ts";
import type { Migration } from "dalbo-store-interface";
import type { Made } from "#src/facts/layout/rebuild.ts";
import { type FolderSeen, listOf } from "#tests/helpers/storeConfigs.ts";
import type { OldRows } from "#src/facts/migrating/classify.ts";
import type { RebuiltStore } from "#src/facts/migrating/steps.ts";

/**
 * A folder's rebuild in memory (slice-003a2a, implementation 5), for the unit tests of `facts
 * migrate`'s two runs: the rows each version-1 store reads, the four files the first run writes, and
 * the moves, each changing what `look` finds. A stop at a move, or at the config's write, is made
 * once, as a power cut would be, so the next run finishes (G11).
 */

/** Where a rebuild stops, once: the move aside, the move in, or the config's write. */
export type Stop = "aside" | "in" | "config";

export interface FakeRebuildOptions {
  /** The rows each version-1 store reads: none, unless given. */
  readonly old?: Partial<Readonly<Record<RebuiltStore, OldRows>>>;
  /** Run before each read of a version-1 store, with how many there have been: a write between, say. */
  readonly onRead?: (rebuild: FakeRebuild, reads: MeasureValue) => void;
  /** Where the rebuild stops, once. */
  readonly stop?: Stop;
}

/** The rebuild's state, for a test to see and change. */
export interface FakeRebuild {
  old: Partial<Record<RebuiltStore, OldRows>>;
  /** The first run's files, `steps.json` as it stands; null when there are none. */
  made: Made | null;
  /** Each move made: `aside sqlite`, `in sqlite`. */
  readonly moved: `${"aside" | "in"} ${RebuiltStore}`[];
  removed: MeasureValue;
  stop: Stop | null;
  reads: MeasureValue;
}

const NONE = measureValueSchema.parse(0);
const oneMore = (count: MeasureValue): MeasureValue => measureValueSchema.parse(count + 1);

export const NO_ROWS: OldRows = { slice: [], sliceUpdate: [], sliceStarted: [] };

export const fakeRebuildOf = (options: FakeRebuildOptions): FakeRebuild => ({
  old: { ...options.old },
  made: null,
  moved: [],
  removed: NONE,
  stop: options.stop ?? null,
  reads: NONE,
});

/** Throws, once, when the rebuild is to stop at `at`. */
export const stopsAt = (rebuild: FakeRebuild, at: Stop): void => {
  if (rebuild.stop !== at) return;
  rebuild.stop = null;
  throw new Error("the power went");
};

/** When a backup already there was made, in a test; the last, the fake's own. */
export type BackedUpAt = `2026-12-${10 | 11 | 12 | 13}T08-00-00Z`;
/** Three backups there already, oldest first. */
export const THREE_THERE: readonly BackedUpAt[] = [
  "2026-12-10T08-00-00Z",
  "2026-12-11T08-00-00Z",
  "2026-12-12T08-00-00Z",
];
export const MADE_AT: BackedUpAt = "2026-12-13T08-00-00Z";
/** Where the fakes' backups are. */
const BACKUPS = backupPathSchema.parse("/home/me/.local/share/dalbo/backups");

export const backupOf = (
  store: BackupOf["store"],
  time: BackedUpAt | "2026-12-12T08-00-00Z-partial",
) => backupPathSchema.parse(`${BACKUPS}/dalbo-mono-repo-0123456789ab-${store}-${time}`);

/** The folder the fake shares with `look`: what it finds, changed by each move. */
export interface Seeing {
  seen: FolderSeen;
}

/** A store's move aside, then in: each made once, `look` finding the store gone, then current. */
const movesOver = (rebuild: FakeRebuild, folder: Seeing, known: readonly Migration[]) => {
  const once = (move: "aside" | "in", store: RebuiltStore, made: FolderSeen): void => {
    const name: FakeRebuild["moved"][number] = `${move} ${store}`;
    if (rebuild.moved.includes(name)) return;
    stopsAt(rebuild, move);
    rebuild.moved.push(name);
    folder.seen = made;
  };
  return ({ store }: { readonly store: RebuiltStore }): Promise<void> => {
    once("aside", store, { ...folder.seen, [store]: "absent" });
    const list = store === "sqlite" ? { list: listOf(known) } : {};
    once("in", store, { ...folder.seen, ...list, [store]: "there" });
    return Promise.resolve();
  };
};

/** `readOld` and `rebuilding`, over the rebuild's state and the folder `look` finds. */
export const fakeRebuilding = (
  options: FakeRebuildOptions,
  rebuild: FakeRebuild,
  folder: Seeing,
  known: readonly Migration[],
): Pick<Facts, "readOld" | "rebuilding"> => ({
  readOld: (_folder, store) => {
    rebuild.reads = oneMore(rebuild.reads);
    options.onRead?.(rebuild, rebuild.reads);
    return Promise.resolve(rebuild.old[store] ?? NO_ROWS);
  },
  rebuilding: (at) => ({
    at: filePathSchema.parse(`${at}/dalbo-store-migrating`),
    steps: () => Promise.resolve(rebuild.made?.steps ?? null),
    zips: () =>
      Promise.resolve(
        rebuild.made === null ? null : { oldZip: rebuild.made.oldZip, newZip: rebuild.made.newZip },
      ),
    write: (made) => {
      rebuild.made = made;
      return Promise.resolve();
    },
    writeSteps: (steps) => {
      if (rebuild.made !== null) rebuild.made = { ...rebuild.made, steps };
      return Promise.resolve();
    },
    aside: (of, now) =>
      backupPathSchema.parse(`${BACKUPS}/dalbo-mono-repo-0123456789ab-${of.store}-${String(now)}`),
    moves: movesOver(rebuild, folder, known),
    remove: () => {
      rebuild.made = null;
      rebuild.removed = oneMore(rebuild.removed);
      return Promise.resolve();
    },
  }),
});

/** The backups the fake lists: one whole at each of `times`, and one left partway where it's asked for. */
export const backupsOf = (
  store: BackupOf["store"],
  times: readonly BackedUpAt[],
  { stoppedThere, partialThere }: Pick<FakeLayoutOptions, "stoppedThere" | "partialThere">,
): Backups => ({
  at: BACKUPS,
  whole: times.map((time) => ({
    path: backupOf(store, time),
    time: backupTimeSchema.parse(time),
    bytes: 1_300_000,
    version: time === stoppedThere ? (VERSION_1.at(3) ?? null) : null,
  })),
  partial: partialThere === true ? [backupOf(store, "2026-12-12T08-00-00Z-partial")] : [],
});
