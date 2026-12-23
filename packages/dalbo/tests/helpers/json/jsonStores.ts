import type { PageFlags, PagesOfRows } from "../../../src/facts/json/pages/pagesOfRows.ts";
import type { Message } from "@optique/core/message";
import { FACTS, type DalboFacts } from "../../../src/facts/schema.ts";
import { type FileOps, type JsonPath } from "../../../src/facts/json/fileOps.ts";
import type { RenderPorts } from "../../../src/facts/json/pages/pagesWritten.ts";
import type { StillCurrent } from "../../../src/facts/json/pages/sharing.ts";
import { jsonRootSchema } from "../../../src/facts/json/jsonFiles.ts";
import {
  type JsonPlace,
  type JsonStore,
  openJsonStore,
} from "../../../src/facts/json/jsonStore.ts";
import type { LockHold } from "../../../src/facts/json/lockHeld.ts";
import type { RepoLists } from "../../../src/facts/kinds/lists.ts";
import type { Agent } from "../../../src/facts/sliceSchema.ts";
import { storeFolderSchema } from "../../../src/facts/storeWhere.ts";
import { type MemoryFileOps, memoryFileOps } from "./memoryFileOps.ts";
import { timedBy } from "../locks/timed.ts";
import { type MemoryLock, memoryLock, steppedClock } from "../locks/memoryLock.ts";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";

/** The JSON store in memory, for its tests (slice-003a3, Design 11): its files, one lock, a clock. */

export const JSON_ROOT = jsonRootSchema.parse("/records/docs/dalbo/system-of-record");
export const LOCK_FOLDER = storeFolderSchema.parse("/stores/repo");

/** How a store is opened on the storage, beyond its author. */
export interface OpenOptions {
  readonly lists?: RepoLists;
  /** Its file operations stop after this many, its opening's own replay among them. */
  readonly stopAfter?: number;
  /** The hold its writes use, never taking the lock. */
  readonly held?: LockHold | null;
  /** Where it's opened: the tests' root and lock folder, unless a judged store says (the fake `Facts`). */
  readonly at?: JsonPlace;
  /** Whether its store is still current: passes, unless a test says otherwise. */
  readonly stillCurrent?: StillCurrent;
}

/** Storage shared by every store opened on it, as one machine's disk and lock are. */
export interface JsonStorage {
  readonly files: Map<JsonPath, string>;
  readonly lock: MemoryLock;
  /** The types whose appends fail, a fault at a write's append. */
  readonly refusing: Set<string>;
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
  readonly flags: (ops: FileOps) => PageFlags;
}

/** Passes: a store just made is still this dalbo's. */
export const STILL_CURRENT: StillCurrent = () => Promise.resolve();

export const jsonStorageOf = (given: PagesGiven): JsonStorage => {
  const files = new Map<JsonPath, string>();
  const lock = memoryLock();
  const refusing = new Set<string>();
  const said: Message[] = [];
  let last = memoryFileOps(files, refusing);
  return {
    files,
    lock,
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
      } = {},
    ) => {
      last = memoryFileOps(files, refusing);
      if (stopAfter !== undefined) last.stopAfter(stopAfter);
      const ports = {
        ops: last.ops,
        lock: lock.port,
        timing: timedBy(steppedClock()),
        lockWait: TEN_SECONDS,
        said: (words: Message) => {
          said.push(words);
        },
        featureFlags: given.flags(last.ops),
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
    featureFlags: given.flags(ops),
  });
