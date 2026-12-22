import type { Message } from "@optique/core/message";
import { workspaceConfigAt } from "../../src/workspace/workspaceConfig.ts";
import { FACTS, type DalboFacts } from "../../src/facts/schema.ts";
import { type FileOps, type JsonPath, jsonPathSchema } from "../../src/facts/json/fileOps.ts";
import type { RenderPorts } from "../../src/facts/json/pages/pagesWritten.ts";
import type { Facts } from "../../src/adapters/ports.ts";
import { JUST_BUILT } from "../../src/commands/store/judged.ts";
import type { StillCurrent } from "../../src/commits/checkpoint.contract.ts";
import { jsonBuiltAt } from "../../src/facts/layout/make.ts";
import { madeStoreOf } from "../../src/facts/layout/version.ts";
import { jsonRootSchema } from "../../src/facts/json/jsonFiles.ts";
import { type JsonPlace, type JsonStore, openJsonStore } from "../../src/facts/json/jsonStore.ts";
import type { LockHold } from "../../src/facts/json/lockHeld.ts";
import type { RepoLists } from "../../src/facts/kinds/lists.ts";
import type { Agent } from "../../src/facts/sliceSchema.ts";
import { storeFolderSchema } from "../../src/facts/storeWhere.ts";
import { type MemoryFileOps, memoryFileOps } from "./memoryFileOps.ts";
import { timedBy } from "./locks/timed.ts";
import { type MemoryLock, memoryLock, steppedClock } from "./locks/memoryLock.ts";
import { TEN_SECONDS } from "../../src/facts/lockWait.ts";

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

export const jsonStorage = (): JsonStorage => {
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
        stillCurrent = JUST_BUILT,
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
        featureFlags: workspaceConfigAt(last.ops, at.root).featureFlags,
        stillCurrent,
      };
      return openJsonStore(FACTS, at, ports, author, held, lists);
    },
  };
};

/**
 * The fake importing port given the JSON store's part (slice-012c, item 166): the store built apart
 * holds a JSON store at a root of its own in `storage`, its `store/` moved to the root given once
 * done, as `importingInto` does on disk.
 */
export const importingIn = <F extends Pick<Facts, "importing">>(
  facts: F,
  storage: JsonStorage,
): F => ({
  ...facts,
  importing: async (folder, json) => {
    const importing = await facts.importing(folder, null);
    if (json === null) return importing;
    const built = jsonRootSchema.parse(`${importing.store.folder}/json`);
    return {
      ...importing,
      store: madeStoreOf(importing.store.folder, jsonBuiltAt(built, json.version)),
      done: async () => {
        for (const [path, text] of storage.files) {
          if (!path.startsWith(`${built}/store/`)) continue;
          storage.files.delete(path);
          storage.files.set(jsonPathSchema.parse(`${json.root}${path.slice(built.length)}`), text);
        }
        await importing.done();
      },
    };
  },
});

/** The ports a write's pages, and `pages render`'s, go through, over `ops` at the test root: the flags read there. */
export const pagePortsOver = (
  ops: FileOps,
  said: (words: Message) => void = () => {},
): RenderPorts => ({
  ops,
  said,
  featureFlags: workspaceConfigAt(ops, JSON_ROOT).featureFlags,
});
