import type { Message } from "@optique/core/message";
import { withIds } from "../factId.ts";
import { DEFAULT_LISTS, type RepoLists } from "../kinds/lists.ts";
import { type FactOf, type FactSchemas, parseStored } from "../schema.ts";
import type { Agent } from "../sliceSchema.ts";
import {
  checkFacts,
  checkKept,
  type FactStore,
  type KeptOf,
  type Written,
  writtenOf,
} from "../store.ts";
import type { StoreFolder } from "../storeWhere.ts";
import type { FileOps } from "./fileOps.ts";
import { type JsonFiles, type JsonRoot, jsonFilesAt } from "./jsonFiles.ts";
import { type ReadAll, readingAll, readLogs } from "./jsonRead.ts";
import { appendRows, replayJournal, type Undo } from "./jsonWrite.ts";
import {
  type PageSaid,
  type PagesFound,
  pagesToWrite,
  rewritePages,
} from "./pages/pagesWritten.ts";
import { type RenderDone, renderShared } from "./pages/pagesShared.ts";
import { type PagesStaged, stagingOver } from "./pages/pagesStaged.ts";
import type { PagePath } from "../../pages/paths.ts";
import {
  SHARED_LOCK,
  type SharedRenderPorts,
  type StillCurrent,
} from "../../commits/checkpoint.contract.ts";
import type { LockWait } from "../lockWait.ts";
import type { WorkspaceConfig } from "../../workspace/workspaceConfig.ts";
import type { LockTiming } from "../../recording/usage/lockTimings.contract.ts";
import { lockedOver, type LockHold, type LockPort } from "./lockHeld.ts";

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
  readonly featureFlags: WorkspaceConfig["featureFlags"];
  /** Asked under the lock before a journal is replayed as it opens, lists, renders or stages (slice-033b). */
  readonly stillCurrent: StillCurrent;
}

/**
 * A write done: what undoes it, under the same hold, for the trio (chosen 1); and the pages it
 * touches written, once every store has it (Design 7).
 */
export interface JsonWritten extends Written {
  readonly undo: Undo;
  readonly pages: () => Promise<void>;
}

export interface JsonStore<S extends FactSchemas<S>> extends FactStore<S> {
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
  /** What a checkpoint does under the lock, once the pages named stale are written (slice-033b). */
  readonly staging: <R>(body: (staged: PagesStaged) => Promise<R>) => Promise<R>;
}

/** Nothing written, so nothing to undo. */
const NOTHING: Undo = () => Promise.resolve();

/** A write as the port has it, its undo left out. */
const plain = ({ written, skipped, ids }: JsonWritten): Written => ({ written, skipped, ids });

/** A write alone: its pages written once its facts are, under the same hold. */
const withPages = async (write: Promise<JsonWritten>): Promise<Written> => {
  const done = await write;
  await done.pages();
  return plain(done);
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
}

/**
 * A journal left, replayed (under the lock): its logs read unchecked, since a rewrite's may hold rows
 * of an older kind (slice-012c, R8); saying nothing, the read after it says each torn line.
 */
const replayedIn = async <S extends FactSchemas<S>>(opened: Opened<S>): Promise<void> => {
  const { ops } = opened.ports;
  const journal = await ops.read(opened.files.journal);
  if (journal === null) return;
  await replayJournal(ops, opened.files, journal, await readLogs(ops, opened.files));
};

/** The rows a log hasn't got, each id once, appended all or none (under the lock). */
const keptIn = async <S extends FactSchemas<S>>(
  opened: Opened<S>,
  rows: readonly KeptOf<S>[],
  given: readonly unknown[],
): Promise<JsonWritten> => {
  const { ops, said } = opened.ports;
  await replayedIn(opened);
  const read = await opened.readAll();
  const holding = new Set(read.rows.map(({ stored }) => stored.id));
  const fresh = rows.filter(
    ({ id }, at) => !holding.has(id) && rows.findIndex((row) => row.id === id) === at,
  );
  const lines = fresh.map(({ id, author, fact }) => ({ ...fact, id, author }));
  const held = [...read.rows.map(({ type, stored }) => ({ type, ...stored })), ...lines];
  const pages = await pagesToWrite(opened.ports, opened.files, lines, held);
  const undo = lines.length === 0 ? NOTHING : await appendRows(ops, opened.files, read, lines);
  return {
    ...writtenOf(
      given,
      fresh.map(({ id }) => id),
    ),
    undo,
    pages: async () => {
      await rewritePages(ops, opened.files, pages, held, said);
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
): Pick<JsonStore<S>, "writeHeld" | "keepHeld"> => ({
  writeHeld: async (facts, hold) => {
    heldHere(opened, hold);
    checkFacts(opened.schemas, facts, opened.lists);
    const ids = await withIds(facts, opened.author);
    return keptIn(
      opened,
      [...ids].map(([id, fact]) => ({ id, author: opened.author, fact })),
      facts,
    );
  },
  keepHeld: (rows, hold) =>
    Promise.resolve().then(() => {
      heldHere(opened, hold);
      checkKept(opened.schemas, rows);
      return keptIn(opened, rows, rows);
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

/** Its pages rendered, and staged from: the lock shared, but under a hold given, which is one go (slice-033b). */
const pagesOf = (
  ports: JsonPorts,
  files: JsonFiles,
  { locking, held }: Pick<SharedRenderPorts, "locking"> & { readonly held: LockHold | null },
): Pick<JsonStore<never>, "everyPage" | "staging"> => {
  const shared: SharedRenderPorts = {
    ...ports,
    said: oncePerPage(ports.said),
    locking,
    clock: ports.timing.clock,
    sharing: held === null ? SHARED_LOCK : null,
  };
  let last: RenderDone["made"] = null;
  return {
    everyPage: async (check) => {
      const { found, made } = await renderShared(shared, files, check);
      last = made;
      return found;
    },
    staging: (body) => stagingOver(shared, files, last, body),
  };
};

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
  const opened: Opened<S> = { schemas, place, ports, files, author, lists, readAll };
  const { locking: locked, exclusive } = lockedOver({ ...ports, folder: place.lockFolder, held });
  const replayed = async (): Promise<void> => {
    if ((await ports.ops.read(files.journal)) !== null) {
      await locked(async () => {
        await ports.stillCurrent();
        await replayedIn(opened);
      });
    }
  };
  const { writeHeld, keepHeld } = heldWritesOf(opened);
  await replayed();
  return {
    batches: "all-or-none",
    root: place.root,
    writeHeld,
    keepHeld,
    locking: locked,
    write: (facts) => locked((hold) => withPages(writeHeld(facts, hold))),
    keep: (rows) => locked((hold) => withPages(keepHeld(rows, hold))),
    list: async (type) => {
      await replayed();
      const read = await readAll();
      return read.rows
        .filter((row) => row.type === type)
        .map(({ stored }) => parseStored(schemas[type], stored));
    },
    exclusive,
    ...pagesOf(ports, files, { locking: locked, held }),
    [Symbol.asyncDispose]: () => Promise.resolve(),
  };
};
