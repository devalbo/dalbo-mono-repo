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
  type ReportDefect,
  testCreateLockManager,
  ok,
} from "@evolu/common";
import {
  createEvoluDeps,
  type EvoluDeps,
  initSharedWorker,
  startDbWorker,
} from "@evolu/common/local-first";
import { createNodeJsSqliteDriver } from "@evolu/nodejs";
import type { FilePath } from "dalbo-facts";
import { notingDriver, workerStopped } from "#src/faults/workerFaults.ts";

installPolyfills();

/**
 * Evolu's platform for a Node process. Evolu ships one for browsers and React Native; on Node,
 * `@evolu/nodejs` gives the SQLite driver and the relay, and this wires the rest from
 * `@evolu/common`'s in-process workers: the database worker and the sync worker run in this
 * process, on its event loop, with Node's own Web Locks.
 *
 * The driver keeps each database in `<name>.db` in the working directory, so the caller changes to
 * the store's folder first (evoluStore.ts). Each process must have a database of its own: two
 * processes writing one file get "database is locked" and lose writes (tried, 2026-12-03), so
 * every author has their own and they meet through a relay.
 */
/** Evolu asks the platform to delete a database's files; dalbo never does (snapshots copy the folder). */
export const keepDatabaseFiles = () => () => Promise.resolve(ok());

/** Evolu asks a page to reload when another build of the app takes over; a process has no page. */
export const noPageToReload = (): void => undefined;

/** An Evolu platform, and how to end it: its workers stopped, and every database they hold closed. */
interface Platform extends AsyncDisposable {
  readonly deps: EvoluDeps;
}

type Channel = Parameters<typeof createBroadcastChannel>[0];

/** What a platform is given: its locks, what its channels are named, and what's done as its worker stops. */
interface PlatformGiven {
  readonly lockManager: LockManager;
  readonly named: (channel: Channel) => Channel;
  readonly stopped: () => void;
}

const createPlatform = ({ lockManager, named, stopped }: PlatformGiven): Platform => {
  const channel: typeof createBroadcastChannel = (name) => createBroadcastChannel(named(name));
  const output = createConsoleStoreOutput();
  // Silent, the platform's and the workers' alike: dalbo says what Evolu refused itself, in its own
  // words, not Evolu's error objects and stacks (slice-002a2).
  const console = createConsole({ output, level: "silent" });
  const reportDefect: ReportDefect = (defect) => {
    stopped();
    workerStopped(defect);
  };
  const run = createRun({
    console,
    consoleStoreOutputEntry: output.entry,
    lockManager,
    reportDefect,
    createWebSocket,
    createBroadcastChannel: channel,
    createMessageChannel,
    createMessagePort,
  });
  const dbWorkerDeps = {
    ...run.deps,
    createSqliteDriver: notingDriver(createNodeJsSqliteDriver),
    deleteDatabaseFiles: keepDatabaseFiles,
  };
  const deps = createEvoluDeps({
    console,
    createDbWorker: () =>
      createWorker((self) => {
        void run(startDbWorker(self), dbWorkerDeps);
      }),
    createStoredWorker: () =>
      createSharedWorker((self) => {
        void run(initSharedWorker(self));
      }),
    createBroadcastChannel: channel,
    createMessageChannel,
    getDevicePersistence: () => Promise.resolve("Persisted"),
    lockManager,
    reloadApp: noPageToReload,
  });
  return { deps, [Symbol.asyncDispose]: () => run[Symbol.asyncDispose]() };
};

const shared: { deps?: EvoluDeps } = {};

/**
 * The process's one Evolu platform. Evolu's in-process channels and locks are shared by the whole
 * process, as a browser tab's are, so a second platform in the same process takes the first for
 * another build and stops (`OtherBuildRunningError`). Every store in the process shares this one,
 * as a tab's Evolu instances share theirs, and it lasts as long as the process, or till its worker stops: the next store
 * then has a new one.
 */
export const nodeEvoluDeps = (): EvoluDeps =>
  (shared.deps ??= createPlatform({
    lockManager: navigator.locks,
    named: (channel) => channel,
    stopped: () => {
      delete shared.deps;
    },
  }).deps);

/**
 * A platform apart from the process's one, for a database made and let go (slice-033, `madeWhole`).
 * The process's one keeps every database it has opened open until the process ends, its store closed
 * or not, so one made by it and then moved would be written where it no longer is ("attempt to write
 * a readonly database"; tried, 2026-12-22). Its channels are named `name`'s, and its locks are its own,
 * by the lock manager Evolu gives its tests for that, so neither platform takes the other for another
 * build. Disposed, its workers stop and its databases are closed.
 */
export const platformApart = (name: FilePath): Platform =>
  createPlatform({
    lockManager: testCreateLockManager(),
    named: (channel) => `${name}:${channel}`,
    stopped: () => {
      // it's its maker's alone, who's told
    },
  });
