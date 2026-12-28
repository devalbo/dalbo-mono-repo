import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { lockedBySomebody, timedBy, memoryLock, steppedClock } from "dalbo-facts/shared-test";
import {
  agentSchema,
  JSONL_FS,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
  holdLock,
  type LockHold,
  type LockPort,
  type FactId,
  TEN_SECONDS,
  type Agent,
  type MeasureValue,
  measureValueSchema,
  type StoreType,
} from "dalbo-facts";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { FolderPorts } from "#src/adapters/folderPorts.ts";
import { type Answer, answerSchema, type Ask, type Facts } from "#src/adapters/ports.ts";
import type { Migration } from "dalbo-store-interface";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import type { Backup } from "#src/facts/layout/backup.ts";
import type { Kept } from "#src/facts/layout/setUp.ts";
import { madeStoreOf } from "#src/facts/layout/version.ts";
import { EvoluBringUpFailed } from "#src/facts/layout/bringUpFailed.ts";
export { FAKE_REPO, NOTHING, SET_UP } from "./storeConfigs.ts";
import { listIn, unlisted } from "./fakeList.ts";
import { type FolderSeen, listOf, SET_UP } from "./storeConfigs.ts";
import { type JsonRoot, StoreUnreadable } from "dalbo-store-json";
import {
  type FakeRebuild,
  fakeRebuilding,
  fakeRebuildOf,
  type FakeRebuildOptions,
  stopsAt,
  backupOf,
  backupsOf,
  MADE_AT,
  type BackedUpAt,
} from "./fakeRebuild.ts";

/**
 * A store folder in memory, for the unit tests of what reads and sets one up (slice-003a2c): what
 * `look` finds, the lock, the stores made and the config written; and the person `ask` asks.
 */
export interface FakeLayoutOptions {
  /** What's in the store folder: set up as the pair at version 1 unless given. */
  readonly seen?: FolderSeen;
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
  /** The JSON store's logs not read, or a row in them no dalbo had (slice-012c, A). */
  readonly rewriteJsonFails?: "read" | "row";
  /** A store's old rows, the ids each was rewritten to (slice-012c, R8): none, unless given. */
  readonly rewritten?: ReadonlyMap<FactId, FactId>;
  /** The store's backups already there, whole: their times. */
  readonly backupsThere?: readonly BackedUpAt[];
  /** A backup left partway already there. */
  readonly partialThere?: true;
  /** The time of a backup there that a stopped run left, at version 1's fourth migration. */
  readonly stoppedThere?: BackedUpAt;
  /** The backup the run that left SQLite's file past its config made, where it's there (slice-062, Design 6). */
  readonly stoppedBackup?: Backup;
  /** The authors whose Evolu databases `bringUp` opens: devalbo, unless given. */
  readonly evoluAuthors?: readonly Agent[];
  /** Answers to `ask`, in order, a store or the JSON store's root; given, there's a terminal, and none left is refused. */
  readonly answers?: readonly (StoreType | "docs/record")[];
  /** This dalbo's migrations: version 1's, unless given (version 2's, for a rebuild). */
  readonly known?: readonly Migration[];
  /** The rebuild's version-1 rows, and where it stops (slice-003a2a). */
  readonly rebuild?: FakeRebuildOptions;
}

/** The ports of `Facts` the fake folder answers. */
export type LayoutPorts = keyof FolderPorts;

/** What the fake folder did, for a test to see. */
export interface FakeLayout {
  seen: FolderSeen;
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
  /** `facts migrate`'s rebuild: its files, its moves, where it stops. */
  readonly rebuild: FakeRebuild;
}

/** The person asked: answering what's given, in order; given none, there's no terminal. */
const fakeAsk = (given: FakeLayoutOptions["answers"], layout: FakeLayout): Ask => {
  const answers = [...(given ?? [])];
  return {
    inTerminal: given !== undefined,
    text: (question): Promise<Answer> => {
      layout.asked.push({ question, choices: [] });
      return Promise.resolve(answerSchema.parse(answers.shift()));
    },
    choose: (question, choices) => {
      layout.asked.push({ question, choices: choices.map((choice) => choice.words) });
      const wanted = answers.shift();
      const answer = choices.find((choice) => choice.value === wanted);
      return answer === undefined
        ? Promise.reject(new Error("the fake was asked, and given no answer it offers"))
        : Promise.resolve(answer.value);
    },
  };
};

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
  (folder) => {
    layout.imported.push("begun");
    return Promise.resolve({
      store: madeStoreOf(storeFolderSchema.parse(`${folder}/${STORE_FILES.importing}`), null),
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
    stopsAt(layout.rebuild, "config");
    layout.written.push(config);
    layout.seen = { ...layout.seen, config: readConfig(JSON.stringify(config)) };
    return Promise.resolve();
  };

/** The JSON store's rewrite (slice-012c, R8): refused as asked, or the ids given, said as done. */
const fakeRewrite =
  (options: FakeLayoutOptions, layout: FakeLayout): Facts["rewriteJson"] =>
  (root, by) => {
    if (options.rewriteJsonFails === "read") return Promise.reject(new Error("permission denied"));
    if (options.rewriteJsonFails === "row") {
      const why = "slikAsked isn't a kind";
      return Promise.reject(new StoreUnreadable(root, "store/days/d.log.jsonl", 3, why));
    }
    layout.migrated.push(
      shownWords(`rewrote the JSON store's old rows, by ${by.runner} for ${by.migration}`),
    );
    const ids = options.rewritten ?? new Map<FactId, FactId>();
    return Promise.resolve({ gone: [...ids.keys()], written: [], ids });
  };

/** `facts migrate`'s ports: a backup made, the store brought up, the backups listed. */
const fakeMigrate = (
  options: FakeLayoutOptions,
  layout: FakeLayout,
): Pick<Facts, "backUp" | "backups" | "stoppedBackup" | "bringUp" | "rewriteJson"> => {
  const times = [...(options.backupsThere ?? [])];
  return {
    backUp: (_folder, of) => {
      if (options.migrateFails === "backUp") return Promise.reject(new Error("no space left"));
      layout.migrated.push(shownWords(`backed up ${of.store}`));
      times.push(MADE_AT);
      return Promise.resolve(backupOf(of.store, MADE_AT));
    },
    backups: (_folder, of) => Promise.resolve(backupsOf(of.store, times, options)),
    stoppedBackup: () => Promise.resolve(options.stoppedBackup ?? null),
    bringUp: (_folder, store, { rowsFrom }) => {
      if (options.migrateFails === store) {
        return Promise.reject(
          store === "evolu"
            ? new EvoluBringUpFailed(agentSchema.parse("cl-albo1"), new Error("database is locked"))
            : new Error("no such table: slice"),
        );
      }
      const from = rowsFrom === null ? "" : `, its old rows from ${rowsFrom}`;
      layout.migrated.push(shownWords(`brought up ${store}${from}`));
      if (store === "sqlite") layout.seen = { ...layout.seen, list: listOf(VERSION_1) };
      const authors = options.evoluAuthors ?? [agentSchema.parse("devalbo")];
      const ids = options.rewritten ?? new Map<FactId, FactId>();
      return Promise.resolve({ authors: store === "evolu" ? authors : [], ids });
    },
    rewriteJson: fakeRewrite(options, layout),
  };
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

/** The fake folder's part of `Facts`, its `Ask`, and what they did. */
export const fakeLayout = (
  options: FakeLayoutOptions,
  // the JSON store's lock, when it's given: one lock a folder, so a write that forgets its hold is refused
  lock: LockPort = memoryLock().port,
): {
  readonly facts: Pick<Facts, LayoutPorts>;
  readonly ask: Ask;
  readonly layout: FakeLayout;
} => {
  const layout: FakeLayout = {
    seen: options.seen ?? SET_UP,
    looks: measureValueSchema.parse(0),
    made: [],
    jsonMade: [],
    filled: [],
    imported: [],
    migrated: [],
    written: [],
    asked: [],
    rebuild: fakeRebuildOf(options.rebuild ?? {}),
  };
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
      make: fakeMake(layout),
      fillSqlite: fakeFill(layout),
      makeJson: fakeMakeJson(options, layout),
      importing: fakeImporting(layout),
      ...fakeMigrate(options, layout),
      writeConfig: fakeWriteConfig(options, layout),
      ...fakeRebuilding(options.rebuild ?? {}, layout.rebuild, layout, known),
    },
    ask: fakeAsk(options.answers, layout),
  };
};
