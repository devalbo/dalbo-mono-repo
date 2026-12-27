import type { Message } from "@optique/core/message";
import {
  type AskedById,
  withIds,
  DEFAULT_LISTS,
  type RepoLists,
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
} from "dalbo-facts";
import type { FileOps } from "./fileOps.ts";
import { type JsonFiles, type JsonRoot, jsonFilesAt } from "./jsonFiles.ts";
import { looksIn, readingsIn, type UnderHold, underHoldOf } from "./jsonLook.ts";
import { type ReadAll, readingAll, readLogs } from "./jsonRead.ts";
import { appendRows, replayJournal, type Undo } from "./jsonWrite.ts";
import { leave, type LeftFile, leftThere } from "./pages/leftToPage.ts";
import { bothLocks, thenPages } from "./pages/letGo.ts";
import {
  type PagesAfterPorts,
  type PagesCameTo,
  writesAnyLeft,
  writesPages,
} from "./pages/pagesAfter.ts";
import type { PageSaid, PagesFound } from "./pages/pagesWritten.ts";
import { type RenderDone, renderShared } from "./pages/pagesShared.ts";
import { type PagesStaged, stagingOver } from "./pages/pagesStaged.ts";
import type { PagePath, PageFlags, PagesOfRows } from "./pages/pagesOfRows.ts";
import { SHARED_LOCK, type SharedRenderPorts, type StillCurrent } from "./pages/sharing.ts";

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
  extends FactStore<S>, Readings<S>, AskedById<S> {
  /** The folder its `store/` and its pages are in. */
  readonly root: JsonRoot;
  readonly writeHeld: (facts: readonly FactOf<S>[], hold: LockHold) => Promise<JsonWritten>;
  readonly keepHeld: (rows: readonly KeptOf<S>[], hold: LockHold) => Promise<JsonWritten>;
  /**
   * Runs `body` under its folder's lock, given the hold: the one it was opened with, the running
   * `exclusive`'s, or the lock taken for it. The trio takes it before SQLite's write opens.
   */
  readonly locking: <R>(body: (hold: LockHold) => Promise<R>) => Promise<R>;
  /**
   * Every page it holds rendered again, or with `check` only looked at (slice-012c, R1: `pages
   * render`), its lock let go between turns (slice-033b): each page and what was found.
   */
  readonly everyPage: (check: boolean) => Promise<PagesFound>;
  /**
   * The pages of whatever has been left, by a write under a hold it was given: for whoever took that hold, once it has let
   * go. Nothing refuses it (slice-033c, Design 13a).
   */
  readonly pagesLeft: () => Promise<PagesCameTo>;
  /** What a checkpoint does under both locks, once what writes have left is on its pages (slice-033b). */
  readonly staging: <R>(body: (staged: PagesStaged) => Promise<R>) => Promise<R>;
}

/** Nothing written, so nothing to undo. */
const NOTHING: Undo = () => Promise.resolve();

/** A write as the port has it, its undo left out. */
const plain = async (write: Promise<JsonWritten>): Promise<Written> => {
  const { written, skipped, ids } = await write;
  return { written, skipped, ids };
};

/** The store as opened: where, with what, as whom. */
interface Opened<S extends FactSchemas<S>> {
  readonly schemas: S;
  readonly place: JsonPlace;
  readonly ports: JsonPorts;
  readonly files: JsonFiles;
  readonly author: Agent;
  readonly lists: RepoLists;
  /** Every log read now, one unchanged since this store last read it not checked again (slice-036). */
  readonly readAll: ReadAll;
  /** Every log as a hold's first need of it found it, a stopped write's journal replayed before (slice-033c, Design 4). */
  readonly underHold: UnderHold;
  /** What its writes have left to be put on pages, till it lets the store go (slice-033c, Design 13a). */
  readonly left: Set<LeftFile>;
}

/**
 * A journal left, replayed (under the lock): its logs read unchecked, since a rewrite's may hold rows
 * of an older kind (slice-012c, R8); saying nothing, the read after it says each torn line.
 */
const replayedIn = async (opened: Pick<Opened<never>, "ports" | "files">): Promise<void> => {
  const { ops } = opened.ports;
  const journal = await ops.read(opened.files.journal);
  if (journal === null) return;
  await replayJournal(ops, opened.files, journal, await readLogs(ops, opened.files));
};

/** What's to be kept, and under which hold. */
interface ToKeep<S extends FactSchemas<S>> {
  readonly rows: readonly KeptOf<S>[];
  readonly given: readonly unknown[];
  readonly hold: LockHold;
}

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
  const paged = lines.filter((line) => pages.mayTouch(line)).map(({ id }) => id);
  if (paged.length > 0) {
    const file = await leave(ops, opened.files, paged);
    opened.left.add(file);
  }
  const undone = lines.length === 0 ? NOTHING : await appendRows(ops, opened.files, read, lines);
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

/** `said`, a page's words once, whatever they are: one the render and then the staging leave is said once. */
const oncePerPage = (said: JsonPorts["said"]): PageSaid => {
  const spoken = new Set<PagePath>();
  return (words, page) => {
    if (page !== undefined && spoken.has(page)) return;
    if (page !== undefined) spoken.add(page);
    said(words);
  };
};

/** Its pages rendered, and staged from, both locks had for each turn and let go between (slice-033b). */
const pagesFrom = (
  ports: JsonPorts,
  files: JsonFiles,
  locking: SharedRenderPorts["locking"],
): Pick<JsonStore<never>, "everyPage" | "staging"> => {
  const shared: SharedRenderPorts = {
    ...ports,
    said: oncePerPage(ports.said),
    locking,
    clock: ports.timing.clock,
    sharing: SHARED_LOCK,
  };
  let last: RenderDone["made"] = null;
  return {
    everyPage: async (check) => {
      const { found, made } = await renderShared(shared, files, check);
      last = made;
      return found;
    },
    staging: (body) => stagingOver(shared, files, { last, body }),
  };
};

/** How it takes the store's lock, still current, and the pages'. */
interface TakenBy extends Pick<PagesAfterPorts, "holdingPages"> {
  readonly current: <R>(body: () => Promise<R>) => Promise<R>;
}

/** What its pages are written through once it has let go: every log read as it reads them, one unchanged not checked again. */
const pagesAfterPorts = <S extends FactSchemas<S>>(
  opened: Opened<S>,
  { current, holdingPages }: TakenBy,
): PagesAfterPorts => ({
  ...opened.ports,
  holdingPages,
  readForPages: async () => {
    const { read, left } = await current(async () => {
      await replayedIn(opened);
      const found = await opened.readAll();
      const there = await leftThere(opened.ports.ops, opened.files);
      return { read: found, left: there };
    });
    return {
      rows: read.rows.map(({ type, stored }) => ({ type, ...stored })),
      left,
    };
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
  const files = jsonFilesAt(place.root);
  const readAll = readingAll(ports.ops, files, schemas, ports.said);
  const underHold = underHoldOf(readAll, () => replayedIn({ ports, files }));
  const locks = bothLocks({ ...ports, folder: place.lockFolder, held });
  const left = new Set<LeftFile>();
  const opened: Opened<S> = {
    schemas,
    place,
    ports,
    files,
    author,
    lists,
    readAll,
    underHold,
    left,
  };
  /** Under the lock, the store still current. */
  const current = <R>(body: (hold: LockHold) => Promise<R>): Promise<R> =>
    locks.locking(async (hold) => {
      await ports.stillCurrent();
      return body(hold);
    });
  const halfWritten = async () => {
    const journal = await ports.ops.read(files.journal);
    return journal !== null;
  };
  const { replayed, ...asked } = looksIn(opened, {
    halfWritten,
    replay: () => current(() => replayedIn(opened)),
  });
  const after = pagesAfterPorts(opened, { current, holdingPages: locks.holdingPages });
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
    root: place.root,
    writeHeld,
    keepHeld,
    locking,
    write: (facts) => plain(locking((hold) => writeHeld(facts, hold))),
    keep: (rows) => plain(locking((hold) => keepHeld(rows, hold))),
    ...asked,
    ...readingsIn(opened, { halfWritten, locked: current }),
    exclusive: (body) => then(() => locks.exclusive(body)),
    ...pagesFrom(ports, files, (body) =>
      locks.holdingPages((holding) => locks.locking(() => body(holding))),
    ),
    pagesLeft: () => writesAnyLeft(after, files),
    [Symbol.asyncDispose]: () => Promise.resolve(),
  };
};
