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
  ok,
} from "@evolu/common";
import {
  createEvoluDeps,
  type EvoluDeps,
  initSharedWorker,
  startDbWorker,
} from "@evolu/common/local-first";
import { createNodeJsSqliteDriver } from "@evolu/nodejs";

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

const createNodeEvoluDeps = (): EvoluDeps => {
  const output = createConsoleStoreOutput();
  // Silent, the platform's and the workers' alike: dalbo says what Evolu refused itself, in its own
  // words, not Evolu's error objects and stacks (slice-002a2).
  const console = createConsole({ output, level: "silent" });
  const run = createRun({
    console,
    consoleStoreOutputEntry: output.entry,
    lockManager: navigator.locks,
    createWebSocket,
    createBroadcastChannel,
    createMessageChannel,
    createMessagePort,
  });
  const dbWorkerDeps = {
    ...run.deps,
    createSqliteDriver: createNodeJsSqliteDriver,
    deleteDatabaseFiles: keepDatabaseFiles,
  };
  return createEvoluDeps({
    console,
    createDbWorker: () =>
      createWorker((self) => {
        void run(startDbWorker(self), dbWorkerDeps);
      }),
    createStoredWorker: () =>
      createSharedWorker((self) => {
        void run(initSharedWorker(self));
      }),
    createBroadcastChannel,
    createMessageChannel,
    getDevicePersistence: () => Promise.resolve("Persisted"),
    lockManager: navigator.locks,
    reloadApp: noPageToReload,
  });
};

const shared: { deps?: EvoluDeps } = {};

/**
 * The process's one Evolu platform. Evolu's in-process channels and locks are shared by the whole
 * process, as a browser tab's are, so a second platform in the same process takes the first for
 * another build and stops (`OtherBuildRunningError`). Every store in the process shares this one,
 * as a tab's Evolu instances share theirs, and it lasts as long as the process.
 */
export const nodeEvoluDeps = (): EvoluDeps => (shared.deps ??= createNodeEvoluDeps());
