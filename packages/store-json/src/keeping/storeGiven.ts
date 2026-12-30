import type { Message } from "@optique/core/message";
import type {
  FactSchemas,
  JsonRoot,
  LockHold,
  LockPort,
  LockTiming,
  LockWait,
  StoreFolder,
} from "dalbo-facts";
import type { PageFlags, PagesOfRows, StillCurrent } from "dalbo-store-interface";
import type { FileOps } from "#src/fileOps.ts";
import type { JsonFiles } from "#src/jsonFiles.ts";
import type { LeftWords } from "#src/pages/pagesAfter.ts";

/** What the JSON store is opened with (slice-003a3): where it is, and what it touches. */

/** Where it is: its root, and the store folder whose `dalbo-store.lock` it takes. */
export interface JsonPlace {
  readonly root: JsonRoot;
  readonly lockFolder: StoreFolder;
}

/** What it touches: its files, the lock, what the lock is timed by, and where a torn line is said. */
export interface JsonPorts {
  readonly ops: FileOps;
  readonly lock: LockPort;
  readonly timing: LockTiming;
  /** How long a write waits for the folder's lock. */
  readonly lockWait: LockWait;
  readonly said: (words: Message) => void;
  /** The workspace's feature flags, read where slik pages render (slice-012f, answer 52). */
  readonly featureFlags: PageFlags;
  /** The pages its rows make, dalbo's to say (slice-031b). */
  readonly pages: PagesOfRows;
  /** What's said where they couldn't be written, dalbo's too (slice-062c). */
  readonly leftWords: LeftWords;
  /** Whoever writes pages has it, one at a time, taken before the store's (slice-033c, Design 13a). */
  readonly pagesLock: LockPort;
  /** Asked under the lock before a journal is replayed as it opens, lists, renders or stages (slice-033b). */
  readonly stillCurrent: StillCurrent;
}

/** What its keeping touches: what an open store does, and its logs' folder. */
export interface JsonKeepingPorts extends JsonPorts {
  /** Whether a folder's there. */
  readonly isFolder: (at: JsonFiles["store"]) => boolean;
  /** A folder made, and those it's in; one that's there left as it is. */
  readonly madeFolder: (at: JsonFiles["store"]) => Promise<void>;
}

/** Where it is, and the hold of its folder's lock it's had under: null, and it takes its own. */
export interface JsonHeldAt {
  readonly root: JsonRoot;
  readonly held: LockHold | null;
}

/** One JSON store: its kinds of fact, what it touches, and where. */
export interface Kept<S extends FactSchemas<S>> extends JsonHeldAt {
  readonly schemas: S;
  readonly ports: JsonKeepingPorts;
  readonly folder: StoreFolder;
  readonly files: JsonFiles;
}
