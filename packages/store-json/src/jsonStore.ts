import type { Message } from "@optique/core/message";
import {
  type AskedById,
  withIds,
  DEFAULT_LISTS,
  type RepoLists,
  type FactId,
  type FactOf,
  type FactSchemas,
  type Readings,
  type Agent,
  checkFacts,
  checkKept,
  type FactStore,
  type KeptOf,
  type Written,
  writtenOf,
  type StoreFolder,
  type LockWait,
  type LockTiming,
  type LockHold,
  type LockPort,
  type HeldWrite,
  type JsonRoot,
} from "dalbo-facts";
import type { FileOps } from "./fileOps.ts";
import { type JsonFiles, jsonFilesAt } from "./jsonFiles.ts";
import { looksIn, readingsIn, type UnderHold, underHoldOf } from "./jsonLook.ts";
import { appendRows, journalFinished, type Undo } from "#src/writing/jsonWrite.ts";
import { refusedWith } from "#src/writing/refusedWrite.ts";
import type { LogsRead } from "#src/reading/logsNeeded.contract.ts";
import { logsReadOver } from "#src/reading/logsRead.ts";
import { leave, type LeftFile } from "#src/pages/leftToPage.ts";
import { bothLocks, thenPages } from "#src/pages/letGo.ts";
import { type LeftWords, type ReadForPages, writesPages } from "#src/pages/pagesAfter.ts";
import { pagesAfterPorts, type StorePages, storePagesOf } from "#src/pages/storePages.ts";
import type { PageFlags, PagesOfRows, SaysOfItself, StillCurrent } from "dalbo-store-interface";
import { JSON_SAYS } from "#src/writing/failedWhere.ts";

/**
 * The JSON store (slice-003a3): each fact a line of JSON in a log under its root's `store/`,
 * readable without dalbo, committed by whoever keeps the folder, never by the store (Design 1).
 * Every write and replay under the store folder's lock, or the hold it was given (chosen 2); a
 * write all or none by its journal (Design 3).
 */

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

/**
 * A write done, and what undoes it, under the same hold, for the trio (chosen 1). The pages it touches are written once
 * the store has been let go (slice-033c, Design 13a).
 */
export interface JsonWritten extends Written {
  readonly undo: Undo;
}

export interface JsonStore<S extends FactSchemas<S>>
  extends FactStore<S>, Readings<S>, AskedById<S>, StorePages, SaysOfItself {
  /** The folder its `store/` and its pages are in. */
  readonly root: JsonRoot;
  readonly writeHeld: (facts: readonly FactOf<S>[], hold: LockHold) => Promise<JsonWritten>;
  readonly keepHeld: (rows: readonly KeptOf<S>[], hold: LockHold) => Promise<JsonWritten>;
  /**
   * Runs `body` under its folder's lock, given the hold: the one it was opened with, the running
   * `exclusive`'s, or the lock taken for it. The trio takes it before SQLite's write opens.
   */
  readonly locking: <R>(body: (hold: LockHold) => Promise<R>) => Promise<R>;
}

/** Nothing written, so nothing to undo. */
const NOTHING: Undo = () => Promise.resolve();

/** A write as the port has it, its undo left out. */
const plain = async (write: Promise<JsonWritten>): Promise<Written> => {
  const { written, skipped, ids } = await write;
  return { written, skipped, ids };
};

/** The store as opened: where, with what, as whom. */
interface Opened<S extends FactSchemas<S>> extends LogsRead {
  readonly schemas: S;
  readonly place: JsonPlace;
  readonly ports: JsonPorts;
  readonly files: JsonFiles;
  readonly author: Agent;
  readonly lists: RepoLists;
  /** Every log as a hold's first need of it found it, a stopped write's journal replayed before (slice-033c, Design 4). */
  readonly underHold: UnderHold;
  /** What its writes have left to be put on pages, till it lets the store go (slice-033c, Design 13a). */
  readonly left: Set<LeftFile>;
}

/** What's to be kept, and under which hold. */
interface ToKeep<S extends FactSchemas<S>> {
  readonly rows: readonly KeptOf<S>[];
  readonly given: readonly unknown[];
  readonly hold: LockHold;
}

/** Rows that are on some page, left to be put on them once the store's let go. */
const leftToPages = async <S extends FactSchemas<S>>(
  { ports, files, left }: Opened<S>,
  paged: readonly FactId[],
): Promise<void> => {
  if (paged.length === 0) return;
  const file = await leave(ports.ops, files, paged).catch(refusedWith);
  left.add(file);
};

/** The rows a log hasn't got, each id once, appended all or none (under the lock). */
const keptIn = async <S extends FactSchemas<S>>(
  opened: Opened<S>,
  { rows, given, hold }: ToKeep<S>,
): Promise<JsonWritten> => {
  const { ops, pages, featureFlags } = opened.ports;
  const read = await opened.underHold.read(hold);
  // Used once: what's appended now, or left by a failure, isn't in it.
  opened.underHold.drop();
  const holding = new Set(read.rows.map(({ stored }) => stored.id));
  const fresh = rows.filter(
    ({ id }, at) => !holding.has(id) && rows.findIndex((row) => row.id === id) === at,
  );
  const lines = fresh.map(({ id, author, fact }) => ({ ...fact, id, author }));
  // Read before the facts are, so a config that can't be read refuses the write, and none of it is kept.
  if (lines.some((line) => pages.mayTouchFlagged(line))) await featureFlags();
  await leftToPages(
    opened,
    lines.filter((line) => pages.mayTouch(line)).map(({ id }) => id),
  );
  const undone = await (lines.length === 0 ? NOTHING : appendRows(ops, opened.files, read, lines));
  return {
    ...writtenOf(
      given,
      fresh.map(({ id }) => id),
    ),
    undo: () => {
      opened.underHold.drop();
      return undone();
    },
  };
};

/** A hold of this store's folder's lock, or refused. */
const heldHere = <S extends FactSchemas<S>>(opened: Opened<S>, hold: LockHold): void => {
  if (hold.folder !== opened.place.lockFolder)
    throw new Error(`a hold of ${hold.folder}'s lock, not ${opened.place.lockFolder}'s`);
};

/** Its writes under a hold, for the trio and for its own `write` and `keep` (chosen 1 and 2). */
const heldWritesOf = <S extends FactSchemas<S>>(
  opened: Opened<S>,
): Pick<JsonStore<S>, HeldWrite> => ({
  writeHeld: async (facts, hold) => {
    heldHere(opened, hold);
    checkFacts(opened.schemas, facts, opened.lists);
    const ids = await withIds(facts, opened.author);
    const rows = [...ids].map(([id, fact]) => ({ id, author: opened.author, fact }));
    return keptIn(opened, { rows, given: facts, hold });
  },
  keepHeld: (rows, hold) =>
    Promise.resolve().then(() => {
      heldHere(opened, hold);
      checkKept(opened.schemas, rows);
      return keptIn(opened, { rows, given: rows, hold });
    }),
});

/** The store as it's opened, nothing read yet. */
const openedOf = <S extends FactSchemas<S>>(
  given: Pick<Opened<S>, "schemas" | "place" | "ports" | "author" | "lists">,
): Opened<S> => {
  const { schemas, place, ports } = given;
  const files = jsonFilesAt(place.root);
  const logs = logsReadOver({ ...ports, files }, schemas);
  const underHold = underHoldOf(logs.whole, {
    replayed: () => journalFinished(ports.ops, files),
    stillCurrent: ports.stillCurrent,
  });
  return { ...given, ...logs, files, underHold, left: new Set() };
};

/** Its rows as pages are made from them, under the lock. */
const rowsNow = async <S extends FactSchemas<S>>(
  opened: Opened<S>,
): Promise<ReadForPages["rows"]> => {
  await journalFinished(opened.ports.ops, opened.files);
  const { rows } = await opened.whole();
  return rows.map(({ type, stored }) => ({ type, ...stored }));
};

/** The lock with the store asked whether it's still current, and whether a write was stopped partway. */
const lockedParts = <S extends FactSchemas<S>>(
  { ports, files }: Opened<S>,
  { locking }: Pick<ReturnType<typeof bothLocks>, "locking">,
) => ({
  current: <R>(body: (hold: LockHold) => Promise<R>): Promise<R> =>
    locking(async (hold) => {
      await ports.stillCurrent();
      return body(hold);
    }),
  halfWritten: async () => {
    const journal = await ports.ops.read(files.journal);
    return journal !== null;
  },
});

/**
 * The JSON store at `place`. Given `held`, its writes use that hold and never take the lock;
 * without, each takes it, and `exclusive`'s body's writes use `exclusive`'s. A journal found as
 * it opens is replayed, under the lock; looked for without it, since a writer may finish meanwhile.
 */
export const openJsonStore = async <S extends FactSchemas<S>>(
  schemas: S,
  place: JsonPlace,
  ports: JsonPorts,
  author: Agent,
  held: LockHold | null,
  lists: RepoLists = DEFAULT_LISTS,
): Promise<JsonStore<S>> => {
  const opened = openedOf({ schemas, place, ports, author, lists });
  const { files, left } = opened;
  const locks = bothLocks({ ...ports, folder: place.lockFolder, held });
  const { current, halfWritten } = lockedParts(opened, locks);
  const { replayed, ...asked } = looksIn(opened, {
    halfWritten,
    replay: () => current(() => journalFinished(ports.ops, files)),
  });
  const after = pagesAfterPorts(ports, files, {
    current,
    holdingPages: locks.holdingPages,
    rows: () => rowsNow(opened),
  });
  const then = thenPages({
    ...locks,
    left,
    said: ports.said,
    writes: (own, said) => writesPages({ ...after, said }, files, own),
  });
  const locking: JsonStore<S>["locking"] = (body) => then(() => locks.locking(body));
  const { writeHeld, keepHeld } = heldWritesOf(opened);
  await replayed();
  return {
    batches: "all-or-none",
    ...JSON_SAYS,
    root: place.root,
    writeHeld,
    keepHeld,
    locking,
    write: (facts) => plain(locking((hold) => writeHeld(facts, hold))),
    keep: (rows) => plain(locking((hold) => keepHeld(rows, hold))),
    ...asked,
    ...readingsIn(opened, { halfWritten, locked: locks.locking }),
    exclusive: (body) => then(() => locks.exclusive(body)),
    ...storePagesOf(after, files, (body) =>
      locks.holdingPages((holding) => locks.locking(() => body(holding))),
    ),
    [Symbol.asyncDispose]: () => Promise.resolve(),
  };
};
