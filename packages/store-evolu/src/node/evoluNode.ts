import { installPolyfills } from "@evolu/common/polyfills";
import {
  createBroadcastChannel,
  createConsole,
  createConsoleStoreOutput,
  createMessageChannel,
  createMessagePort,
  createRun,
  createSharedWorker,
  createWebSocket,
  createWorker,
  testCreateLockManager,
  ok,
  type Result,
} from "@evolu/common";
import {
  createEvoluDeps,
  type EvoluDeps,
  initSharedWorker,
  startDbWorker,
} from "@evolu/common/local-first";
import { createNodeJsSqliteDriver } from "@evolu/nodejs";
import type { Agent, FilePath } from "dalbo-facts";
import { drivenIn } from "./drivenIn.ts";
import { untilStopped } from "./untilStopped.ts";
import { databaseOf, type EvoluFolder } from "./files.ts";
import { notingDriver, workerStopped } from "#src/faults/workerFaults.ts";

installPolyfills();

/**
 * Evolu's platform for a Node process. Evolu ships one for browsers and React Native; on Node,
 * `@evolu/nodejs` gives the SQLite driver and the relay, and this wires the rest from
 * `@evolu/common`'s in-process workers: the database worker and the sync worker run in this
 * process, on its event loop, with a lock manager of each platform's own.
 *
 * The driver keeps each database in `<name>.db` in the working directory, so each platform's opens it
 * from its own folder (`drivenIn`). Each process must have a database of its own: two
 * processes writing one file get "database is locked" and lose writes (tried, 2026-12-03), so
 * every author has their own and they meet through a relay.
 */
/** Evolu asks the platform to delete a database's files; dalbo never does (snapshots copy the folder). */
export const keepDatabaseFiles = (): (() => Promise<Result<void>>) => () => Promise.resolve(ok());

/** Evolu asks a page to reload when another build of the app takes over; a process has no page. */
export const noPageToReload = (): void => undefined;

/** An Evolu platform, and how to end it: its workers stopped, and every database they hold closed. */
interface Platform extends AsyncDisposable {
  readonly deps: EvoluDeps;
}

/** Each author's database's platform, while its worker goes; none before its first store. */
const SHARED = new Map<FilePath, EvoluDeps>();

/** A console that prints nothing, the platform's and the workers' alike: dalbo says what Evolu refused itself, in its own words, not Evolu's error objects and stacks (slice-002a2). */
const silent = () => {
  const output = createConsoleStoreOutput();
  return { output, console: createConsole({ output, level: "silent" }) };
};

/** What a platform's tasks run in: its channels named for it alone, its locks its own, and its worker's stop told to the stores of `whose`. */
const runFor = (whose: FilePath, ended?: () => void) => {
  const name = crypto.randomUUID();
  const stopping = new AbortController();
  const channel: typeof createBroadcastChannel = (each) =>
    createBroadcastChannel(`${name}:${each}`);
  const { output, console } = silent();
  const shared = {
    console,
    lockManager: testCreateLockManager(),
    createBroadcastChannel: channel,
    createMessageChannel,
  };
  const run = createRun({
    ...shared,
    consoleStoreOutputEntry: output.entry,
    reportDefect: workerStopped(whose, () => {
      stopping.abort();
      ended?.();
    }),
    createWebSocket,
    createMessagePort,
  });
  return { run, shared, stopped: stopping.signal };
};

/**
 * A platform that keeps its databases in `at`, whose channels are named for it alone, and whose locks are its own, by the lock manager Evolu
 * gives its tests for that: so none takes another in this process for another build, nor waits for the locks of one whose worker
 * stopped, which are never let go. Its worker's stop is told to the stores of `whose`, and `ended` called.
 */
const createPlatform = (
  at: EvoluFolder | FilePath,
  whose: FilePath,
  ended?: () => void,
): Platform => {
  const { run, shared, stopped } = runFor(whose, ended);
  const dbWorkerDeps = {
    ...run.deps,
    createSqliteDriver: notingDriver(drivenIn(at, createNodeJsSqliteDriver)),
    deleteDatabaseFiles: keepDatabaseFiles,
  };
  const deps = createEvoluDeps({
    ...shared,
    createDbWorker: () =>
      createWorker((self) => {
        void run(startDbWorker(self), dbWorkerDeps);
      }),
    createStoredWorker: () =>
      createSharedWorker((self) => {
        void run(initSharedWorker(untilStopped(self, stopped)));
      }),
    getDevicePersistence: () => Promise.resolve("Persisted"),
    reloadApp: noPageToReload,
  });
  return { deps, [Symbol.asyncDispose]: () => run[Symbol.asyncDispose]() };
};

/**
 * The Evolu platform of `author`'s database in `folder`: every store of it in the process shares it, as a tab's Evolu instances
 * share theirs, and no other's does, since one file that can't be opened ends the whole platform (slice-033d2, Design 5). It lasts
 * as long as the process, or till its worker stops: that database's next store then has a new one.
 */
export const nodeEvoluDeps = (folder: EvoluFolder, author: Agent): EvoluDeps => {
  const whose = databaseOf(folder, author);
  const there = SHARED.get(whose);
  if (there !== undefined) return there;
  const { deps } = createPlatform(folder, whose, () => {
    SHARED.delete(whose);
  });
  SHARED.set(whose, deps);
  return deps;
};

/**
 * A platform apart from the one the database's stores share, for it to be made by and let go (slice-033, `madeWhole`). The shared one
 * keeps its database open until the process ends, its store closed or not, so one made by it and then moved would be written where it
 * no longer is ("attempt to write a readonly database"; tried, 2026-12-22). Disposed, its workers stop and its databases are closed.
 * It keeps the database in `making`, and its stop is told to the stores of `whose`: the one that's having it made waits on it.
 */
export const platformApart = (whose: FilePath, making: FilePath): Platform =>
  createPlatform(making, whose);
