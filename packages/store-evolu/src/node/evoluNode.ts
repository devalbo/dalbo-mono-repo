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

/** What a platform is told apart by: the folder it makes a database in, or, for the process's, any id. */
type PlatformName = FilePath | ReturnType<Crypto["randomUUID"]>;

/** The process's one platform, while its worker goes; none before the first store. */
const SHARED = new Map<PlatformName, EvoluDeps>();

/**
 * A platform whose channels are named `name`'s, and whose locks are its own, by the lock manager Evolu gives its tests for that:
 * so none takes another in this process for another build, nor waits for the locks of one whose worker stopped, which are never
 * let go.
 */
const createPlatform = (name: PlatformName): Platform => {
  const lockManager = testCreateLockManager();
  const channel: typeof createBroadcastChannel = (each) =>
    createBroadcastChannel(`${name}:${each}`);
  const output = createConsoleStoreOutput();
  // Silent, the platform's and the workers' alike: dalbo says what Evolu refused itself, in its own
  // words, not Evolu's error objects and stacks (slice-002a2).
  const console = createConsole({ output, level: "silent" });
  const reportDefect: ReportDefect = (defect) => {
    SHARED.delete(name);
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

/**
 * The process's one Evolu platform: every store in the process shares it, as a tab's Evolu instances share theirs. It lasts as
 * long as the process, or till its worker stops: the next store then has a new one.
 */
export const nodeEvoluDeps = (): EvoluDeps => {
  const [there] = SHARED.values();
  if (there !== undefined) return there;
  const name = crypto.randomUUID();
  const { deps } = createPlatform(name);
  SHARED.set(name, deps);
  return deps;
};

/**
 * A platform apart from the process's one, for a database made and let go (slice-033, `madeWhole`).
 * The process's one keeps every database it has opened open until the process ends, its store closed
 * or not, so one made by it and then moved would be written where it no longer is ("attempt to write
 * a readonly database"; tried, 2026-12-22). Disposed, its workers stop and its databases are closed.
 */
export const platformApart = (name: FilePath): Platform => createPlatform(name);
