import type { KeepsPages, PageFlags, PagesOfRows, StillCurrent } from "dalbo-store-interface";
import { message, type Message } from "@optique/core/message";
import {
  type AlarmClock,
  FACTS,
  type DalboFacts,
  type LockHold,
  type RepoLists,
  type Agent,
  jsonRootSchema,
  STORE_FILES,
  storeFolderSchema,
  TEN_SECONDS,
  DEFAULT_LISTS,
  type TimesPart,
} from "dalbo-facts";
import type { FileOps } from "#src/fileOps.ts";
import { jsonFileIs } from "#src/keeping/fileIs.ts";
import type { PagesHold, RenderPorts } from "#src/pages/pagesWritten.ts";
import { type JsonStore, openJsonStore } from "#src/jsonStore.ts";
import type { JsonPlace, JsonPorts } from "#src/keeping/storeGiven.ts";
import { type MemoryFileOps, memoryFileOps } from "./memoryFileOps.ts";
import {
  timedBy,
  type MemoryLock,
  memoryLock,
  memoryLockOf,
  steppedClock,
  unparted,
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
  /** What times each part of a hold of the pages' lock: nothing, unless given. */
  readonly part?: TimesPart;
}

type Refused = Parameters<NonNullable<Parameters<typeof memoryFileOps>[1]>["has"]>[0];

/** A store opened on it, what each of its files is said too, as its keeping opens it. */
export interface OpenedJson extends JsonStore<DalboFacts>, Pick<KeepsPages, "fileIs"> {}

/** Storage shared by every store opened on it, as one machine's disk and lock are. */
export interface JsonStorage {
  readonly files: MemoryFileOps["files"];
  readonly lock: MemoryLock;
  /** Whoever writes pages has it. */
  readonly pagesLock: MemoryLock;
  /** The types whose appends fail, a fault at a write's append. */
  readonly refusing: Set<Refused>;
  /** Everything said, a torn line's words. */
  readonly said: readonly Message[];
  /** Something said, kept with the rest. */
  readonly say: JsonPorts["said"];
  /** The last file operations a store was opened on: stop them, or read what they did. */
  readonly last: () => MemoryFileOps;
  /** A store opened as `author`: its operations stopping as `stopAfter` says, and writing under `held`. */
  readonly open: (author: Agent, options?: OpenOptions) => Promise<OpenedJson>;
}

/** What the store is given of its pages: which there are, and the flags over its file operations. */
export interface PagesGiven {
  readonly pages: PagesOfRows;
  /** What's said where a write's pages couldn't be written. */
  readonly leftWords: JsonPorts["leftWords"];
  readonly flags: (ops: FileOps, at: JsonPlace, say: (words: Message) => void) => PageFlags;
}

/** Made-up words for pages left, for a store whose own aren't what's tested. */
export const madeUpLeft: JsonPorts["leftWords"] = (why) =>
  message`made up: its pages are left (${why})`;

/** The pages' lock as whoever writes pages is given it, for a test that writes them itself. */
export const HOLDING_PAGES: PagesHold = { of: STORE_FILES.pagesLock };

/** Passes: a store just made is still this dalbo's. */
export const stillThisDalbos: StillCurrent = () => Promise.resolve();

/** Where a store is opened unless a test says. */
const USUAL_PLACE: JsonPlace = { root: JSON_ROOT, lockFolder: LOCK_FOLDER };

/** What every store on one storage is opened with. */
interface Shared extends Pick<JsonStorage, "lock" | "pagesLock" | "say"> {
  readonly given: PagesGiven;
}

/** A store's ports over `ops`, on the storage's locks. */
const portsOver = (
  { given, lock, pagesLock, say }: Shared,
  ops: FileOps,
  { at = USUAL_PLACE, stillCurrent = stillThisDalbos, clock, part }: OpenOptions,
): JsonPorts => ({
  ops,
  lock: lock.port,
  pagesLock: pagesLock.port,
  timing: { ...timedBy(clock ?? steppedClock(0)), part: part ?? unparted },
  lockWait: TEN_SECONDS,
  said: say,
  featureFlags: given.flags(ops, at, say),
  pages: given.pages,
  leftWords: given.leftWords,
  stillCurrent,
});

export const jsonStorageOf = (given: PagesGiven): JsonStorage => {
  const files: JsonStorage["files"] = new Map();
  const refusing: JsonStorage["refusing"] = new Set();
  const said: Message[] = [];
  const say = (words: Message) => {
    said.push(words);
  };
  const locks = { lock: memoryLock(), pagesLock: memoryLockOf("pages") };
  const now = { last: memoryFileOps(files, refusing) };
  return {
    files,
    ...locks,
    refusing,
    said,
    say,
    last: () => now.last,
    open: async (author, asked) => {
      const options = asked ?? {};
      const { lists, stopAfter, held = null, at = USUAL_PLACE } = options;
      const last = memoryFileOps(files, refusing);
      now.last = last;
      if (stopAfter !== undefined) last.stopAfter(stopAfter);
      const ports = portsOver({ given, ...locks, say }, last.ops, options);
      const store = await openJsonStore(FACTS, at, ports, author, held, lists ?? DEFAULT_LISTS);
      return { ...store, fileIs: jsonFileIs };
    },
  };
};

/** The ports a write's pages, and `pages render`'s, go through, over `ops` at the test root: the flags read there. */
export const pagePortsOf =
  (given: PagesGiven) =>
  (ops: FileOps, say?: (words: Message) => void): RenderPorts => {
    const said = say ?? (() => {});
    return {
      ops,
      said,
      pages: given.pages,
      timing: { part: unparted },
      featureFlags: given.flags(ops, { root: JSON_ROOT, lockFolder: LOCK_FOLDER }, said),
    };
  };
