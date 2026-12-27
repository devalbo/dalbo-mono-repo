import type { PageFlags, PagesOfRows } from "../src/pages/pagesOfRows.ts";
import type { Message } from "@optique/core/message";
import {
  type AlarmClock,
  FACTS,
  type DalboFacts,
  type LockHold,
  type RepoLists,
  type Agent,
  STORE_FILES,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import type { FileOps } from "../src/fileOps.ts";
import type { PagesHold, RenderPorts } from "../src/pages/pagesWritten.ts";
import type { StillCurrent } from "../src/pages/sharing.ts";
import { jsonRootSchema } from "../src/jsonFiles.ts";
import { type JsonPlace, type JsonStore, openJsonStore } from "../src/jsonStore.ts";
import { type MemoryFileOps, memoryFileOps } from "./memoryFileOps.ts";
import {
  timedBy,
  type MemoryLock,
  memoryLock,
  memoryLockOf,
  steppedClock,
} from "dalbo-facts/shared-test";

/** The JSON store in memory, for its tests (slice-003a3, Design 11): its files, one lock, a clock. */

export const JSON_ROOT = jsonRootSchema.parse("/records/docs/dalbo/system-of-record");
export const LOCK_FOLDER = storeFolderSchema.parse("/stores/repo");

/** How a store is opened on the storage, beyond its author. */
export interface OpenOptions {
  readonly lists?: RepoLists;
  /** Its file operations stop after this many, its opening's own replay among them. */
  readonly stopAfter?: Parameters<MemoryFileOps["stopAfter"]>[0];
  /** The hold its writes use, never taking the lock. */
  readonly held?: LockHold | null;
  /** Where it's opened: the tests' root and lock folder, unless a judged store says (the fake `Facts`). */
  readonly at?: JsonPlace;
  /** Whether its store is still current: passes, unless a test says otherwise. */
  readonly stillCurrent?: StillCurrent;
  /** What its waits go by: a clock of its own, unless given. */
  readonly clock?: AlarmClock;
}

type Refused = Parameters<NonNullable<Parameters<typeof memoryFileOps>[1]>["has"]>[0];

/** Storage shared by every store opened on it, as one machine's disk and lock are. */
export interface JsonStorage {
  readonly files: MemoryFileOps["files"];
  readonly lock: MemoryLock;
  /** Whoever writes pages has it. */
  readonly pagesLock: MemoryLock;
  /** The types whose appends fail, a fault at a write's append. */
  readonly refusing: Set<Refused>;
  /** Everything said, a torn line's words. */
  readonly said: Message[];
  /** The last file operations a store was opened on: stop them, or read what they did. */
  readonly last: () => MemoryFileOps;
  /** A store opened as `author`: its operations stopping as `stopAfter` says, and writing under `held`. */
  readonly open: (author: Agent, options?: OpenOptions) => Promise<JsonStore<DalboFacts>>;
}

/** What the store is given of its pages: which there are, and the flags over its file operations. */
export interface PagesGiven {
  readonly pages: PagesOfRows;
  readonly flags: (ops: FileOps, at: JsonPlace, say: (words: Message) => void) => PageFlags;
}

/** The pages' lock as whoever writes pages is given it, for a test that writes them itself. */
export const HOLDING_PAGES: PagesHold = { of: STORE_FILES.pagesLock };

/** Passes: a store just made is still this dalbo's. */
export const STILL_CURRENT: StillCurrent = () => Promise.resolve();

export const jsonStorageOf = (given: PagesGiven): JsonStorage => {
  const files: JsonStorage["files"] = new Map();
  const lock = memoryLock();
  const pagesLock = memoryLockOf("pages");
  const refusing: JsonStorage["refusing"] = new Set();
  const said: Message[] = [];
  const say = (words: Message) => {
    said.push(words);
  };
  let last = memoryFileOps(files, refusing);
  return {
    files,
    lock,
    pagesLock,
    refusing,
    said,
    last: () => last,
    open: (
      author,
      {
        lists,
        stopAfter,
        held = null,
        at = { root: JSON_ROOT, lockFolder: LOCK_FOLDER },
        stillCurrent = STILL_CURRENT,
        clock,
      } = {},
    ) => {
      last = memoryFileOps(files, refusing);
      if (stopAfter !== undefined) last.stopAfter(stopAfter);
      const ports = {
        ops: last.ops,
        lock: lock.port,
        pagesLock: pagesLock.port,
        timing: timedBy(clock ?? steppedClock()),
        lockWait: TEN_SECONDS,
        said: say,
        featureFlags: given.flags(last.ops, at, say),
        pages: given.pages,
        stillCurrent,
      };
      return openJsonStore(FACTS, at, ports, author, held, lists);
    },
  };
};

/** The ports a write's pages, and `pages render`'s, go through, over `ops` at the test root: the flags read there. */
export const pagePortsOf =
  (given: PagesGiven) =>
  (ops: FileOps, said: (words: Message) => void = () => {}): RenderPorts => ({
    ops,
    said,
    pages: given.pages,
    featureFlags: given.flags(ops, { root: JSON_ROOT, lockFolder: LOCK_FOLDER }, said),
  });
