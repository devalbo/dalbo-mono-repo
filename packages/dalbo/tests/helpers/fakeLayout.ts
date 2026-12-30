import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { lockedBySomebody, timedBy, memoryLock, steppedClock } from "dalbo-facts/shared-test";
import {
  type CommandName,
  JSONL_FS,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
  holdLock,
  lockedOver,
  type LockHold,
  type LockPort,
  type FactId,
  TEN_SECONDS,
  type Agent,
  type MeasureValue,
  measureValueSchema,
  type StoreType,
  type JsonRoot,
} from "dalbo-facts";
import type { ShownWords } from "dalbo-brands";
import type { FolderPorts } from "#src/adapters/folderPorts.ts";
import type { Ask, Facts } from "#src/adapters/ports.ts";
import { fakeNotes } from "#tests/helpers/fakeFolder/fakeNotes.ts";
import type { Migration } from "dalbo-store-interface";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import type { Backup } from "#src/facts/layout/backup.ts";
import type { RewriteLeft } from "#src/facts/migrating/rewriteKept.ts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import type { MigrateLeft } from "#src/facts/migrating/migrateKept.ts";
import type { Kept } from "#src/facts/layout/setUp.ts";
import { madeStoreOf } from "#src/facts/layout/version.ts";
export { FAKE_REPO, NOTHING, SET_UP } from "./storeConfigs.ts";
import { fakeWholeRun } from "#tests/helpers/fakeFolder/fakeWholeRun.ts";
import { fakeMigrate } from "#tests/helpers/fakeFolder/fakeMigrate.ts";
import { fakeAsk } from "#tests/helpers/fakeFolder/fakeAsk.ts";
import { listIn, unlisted } from "#tests/helpers/fakeFolder/fakeList.ts";
import { type FolderSeen, SET_UP } from "./storeConfigs.ts";
import type { BackedUpAt } from "#tests/helpers/fakeFolder/fakeBackups.ts";

/**
 * A store folder in memory, for the unit tests of what reads and sets one up (slice-003a2c): what
 * `look` finds, the lock, the stores made and the config written; and the person `ask` asks.
 */
export interface FakeLayoutOptions {
  /** What's in the store folder: set up as the pair at version 1 unless given. */
  readonly seen?: FolderSeen;
  /** The command that a write's note names; `slices` unless given (slice-062g). */
  readonly noted?: CommandName;
  /** A JSON store already under the root given, as a clone of the repo has. */
  readonly jsonThere?: true;
  /** The root can't be written. */
  readonly rootRefused?: true;
  /** Another dalbo holds the lock past the wait. */
  readonly locked?: true;
  /** Run inside the lock, before the second look: another `init`, say. */
  readonly underLock?: (layout: FakeLayout) => void;
  /** `facts migrate`'s step that fails: the backup, SQLite's migrations, an author's Evolu, the config. */
  readonly migrateFails?: "backUp" | "sqlite" | "evolu" | "writeConfig";
  /** The JSON store's logs not read: the disk's refusal (slice-012c, A). */
  readonly rewriteJsonFails?: "read";
  /** SQLite's or Evolu's old rows, the ids each was rewritten to (slice-012c, R8): none, unless given. */
  readonly rewritten?: ReadonlyMap<FactId, FactId>;
  /** The store's backups already there, whole: their times. */
  readonly backupsThere?: readonly BackedUpAt[];
  /** A backup left partway already there. */
  readonly partialThere?: true;
  /** The time of a backup there that a stopped run left, at version 1's fourth migration. */
  readonly stoppedThere?: BackedUpAt;
  /** The backup the run that left SQLite's file past its config made, where it's there (slice-062, Design 6). */
  readonly stoppedBackup?: Backup;
  /** What a run that stopped kept of its rewrite (slice-062b, Design 6): nothing, unless given. */
  readonly rewriteLeft?: RewriteLeft;
  /** The stores a run of `facts migrate` goes over: each that's there, with no rows in it, unless given (slice-062h). */
  readonly toMigrate?: readonly StoreToMigrate[];
  /** What a run of `facts migrate` that stopped kept: nothing, unless given (slice-062h, Design 3). */
  readonly migrateLeft?: MigrateLeft;
  /** The authors whose Evolu databases `bringUp` opens: devalbo, unless given. */
  readonly evoluAuthors?: readonly Agent[];
  /** Answers to `ask`, in order, a store or the JSON store's root; given, there's a terminal, and none left is refused. */
  readonly answers?: readonly (StoreType | "docs/record")[];
  /** This dalbo's migrations: version 1's, unless given. */
  readonly known?: readonly Migration[];
}

/** The ports of `Facts` the fake folder answers. */
export type LayoutPorts = keyof FolderPorts;
/** The fake folder's own: the JSON store's keeping is over its files, which the context has (`jsonPortsIn`). */
export type FolderAlone = Pick<Facts, Exclude<LayoutPorts, "jsonIn">>;

/** What the fake folder did, for a test to see. */
export interface FakeLayout {
  /** How many times the folder was looked at. */
  looks: MeasureValue;
  readonly made: Kept[];
  /** Each root the JSON store's folder was made under, in order. */
  readonly jsonMade: JsonRoot[];
  /** Each backup made, and each store brought up, in order. */
  readonly migrated: ShownWords[];
  /** Each lost SQLite file filled: begun, and whether it was put in its place. */
  readonly filled: ("begun" | "done")[];
  /** What `facts import` did in its own folder: begun, each store made, then done or dropped. */
  readonly imported: ("begun" | "done" | "dropped" | `made ${Kept}`)[];
  readonly written: StoreConfig[];
  readonly asked: { readonly question: ShownWords; readonly choices: readonly ShownWords[] }[];
  /** The folder as `look` finds it, changed by what's done to it. */
  seen: FolderSeen;
}

/** A lost SQLite file filled: begun, then done, the folder's SQLite current once it is. */
const fakeFill =
  (layout: FakeLayout): Facts["fillSqlite"] =>
  (folder) => {
    layout.filled.push("begun");
    return Promise.resolve({
      store: madeStoreOf(storeFolderSchema.parse(`${folder}/${STORE_FILES.filling}`), null),
      done: () => {
        layout.filled.push("done");
        layout.seen = { ...unlisted(layout.seen), sqlite: "there" };
        return Promise.resolve();
      },
    });
  };

/** The JSON store's folder made: there from now on. */
const fakeMakeJson =
  (options: FakeLayoutOptions, layout: FakeLayout): Facts["makeJson"] =>
  ({ jsonRoot }) => {
    if (jsonRoot === null) return Promise.reject(new Error("no JSON store in the config"));
    if (options.rootRefused === true) return Promise.reject(new Error("EACCES: permission denied"));
    layout.jsonMade.push(jsonRoot);
    layout.seen = { ...layout.seen, [JSONL_FS]: "there" };
    return Promise.resolve({ root: jsonRoot, made: options.jsonThere !== true });
  };

/** A store built apart: begun, then put in place, the stores made there now the folder's; or dropped. */
const fakeImporting =
  (layout: FakeLayout): Facts["importing"] =>
  (folder, config) => {
    layout.imported.push("begun");
    return Promise.resolve({
      store: madeStoreOf(storeFolderSchema.parse(`${folder}/${STORE_FILES.importing}`), config),
      done: () => {
        layout.imported.push("done");
        layout.seen = {
          ...unlisted(layout.seen),
          ...(layout.imported.includes("made sqlite") ? { sqlite: "there" } : {}),
          ...(layout.imported.includes("made evolu") ? { evolu: "there" } : {}),
        };
        return Promise.resolve();
      },
      drop: () => {
        layout.imported.push("dropped");
        return Promise.resolve();
      },
    });
  };

/** The config written, or "disk full" when the fake says so. */
const fakeWriteConfig =
  (options: FakeLayoutOptions, layout: FakeLayout): Facts["writeConfig"] =>
  (_folder, config) => {
    if (options.migrateFails === "writeConfig") return Promise.reject(new Error("disk full"));
    layout.written.push(config);
    layout.seen = { ...layout.seen, config: readConfig(JSON.stringify(config)) };
    return Promise.resolve();
  };

/** A store made: in `facts import`'s own folder, or in the store folder, which then holds it. */
const fakeMake =
  (layout: FakeLayout): Facts["make"] =>
  (folder, store) => {
    if (folder.endsWith(STORE_FILES.importing)) {
      layout.imported.push(`made ${store}`);
      return Promise.resolve();
    }
    layout.made.push(store);
    layout.seen = {
      ...unlisted(layout.seen),
      ...(store === "sqlite" ? { sqlite: "there" } : { evolu: "there" }),
    };
    return Promise.resolve();
  };

/** What the fake folder did, before anything. */
const nothingDone = (options: FakeLayoutOptions): FakeLayout => ({
  seen: options.seen ?? SET_UP,
  looks: measureValueSchema.parse(0),
  made: [],
  jsonMade: [],
  filled: [],
  imported: [],
  migrated: [],
  written: [],
  asked: [],
});

/** The fake folder's part of `Facts`, its `Ask`, and what they did. */
export const fakeLayout = (
  options: FakeLayoutOptions,
  // the JSON store's lock, when it's given: one lock a folder, so a write that forgets its hold is refused
  lock: LockPort = memoryLock().port,
): {
  readonly facts: FolderAlone;
  readonly ask: Ask;
  readonly layout: FakeLayout;
} => {
  const layout = nothingDone(options);
  const known = options.known ?? VERSION_1;
  return {
    layout,
    facts: {
      known,
      configOf: () => Promise.resolve(layout.seen.config),
      look: () => {
        layout.looks = measureValueSchema.parse(layout.looks + 1);
        return Promise.resolve(layout.seen);
      },
      sqliteList: () => Promise.resolve(listIn(layout.seen, known)),
      holdingLock: <R>(folder: StoreFolder, body: (hold: LockHold) => Promise<R>) => {
        const locked = lockedBySomebody(folder, TEN_SECONDS.ms(), "folder");
        if (options.locked === true) return Promise.reject(locked);
        options.underLock?.(layout);
        return holdLock(lock, timedBy(steppedClock()), folder, body, TEN_SECONDS);
      },
      lockedIn: (folder, held) =>
        lockedOver({ folder, held, lock, timing: timedBy(steppedClock()), lockWait: TEN_SECONDS }),
      writeNotesIn: fakeNotes(options.noted),
      isThere: (_judged, store) =>
        layout.seen[store] === "there" || (store === JSONL_FS && options.jsonThere === true),
      make: fakeMake(layout),
      fillSqlite: fakeFill(layout),
      makeJson: fakeMakeJson(options, layout),
      importing: fakeImporting(layout),
      ...fakeMigrate(options, layout),
      ...fakeWholeRun(options, layout),
      writeConfig: fakeWriteConfig(options, layout),
    },
    ask: fakeAsk(options.answers, layout),
  };
};
