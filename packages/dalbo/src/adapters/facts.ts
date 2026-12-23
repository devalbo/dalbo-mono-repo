import { oldRowsRewriter } from "../facts/migrating/rewrite.ts";
import { PAGES } from "../pages/pagesMade.ts";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { folderLocked } from "../facts/evolu/folderLocked.ts";
import { otherAuthorsIn } from "../facts/evolu/otherAuthors.ts";
import { everyEvoluStore, evoluAuthorsIn, openEvoluReader } from "../facts/evoluReader.ts";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "../facts/evoluStore.ts";
import { relayFolderSchema } from "../facts/relayAddress.ts";
import { startRelay } from "../facts/evolu/evoluRelay.ts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "../facts/sqliteStore.ts";
import { JSONL_FS, STORE_FILES } from "../facts/storeWhere.ts";
import { holdingLock } from "../facts/layout/lock.ts";
import { lookAt } from "../facts/layout/look.ts";
import {
  fillingSqlite,
  importingInto,
  makeJson,
  makeStore,
  writeConfig,
} from "../facts/layout/make.ts";
import { backUp, backupsOf } from "../facts/layout/backup.ts";
import { bringUpIn } from "../facts/layout/bringUp.ts";
import { knownMigrations } from "../facts/layout/migrations.ts";
import { rebuildingIn } from "../facts/layout/rebuild.ts";
import { readOldEvolu, readOldSqlite } from "../facts/migrating/readOld.ts";
import { jsonFilesAt } from "../facts/json/jsonFiles.ts";
import { rewriteJson } from "../facts/json/jsonRewrite.ts";
import { saidOnce } from "../facts/json/jsonRead.ts";
import { type JsonStore, openJsonStore } from "../facts/json/jsonStore.ts";
import { workspaceConfigAt } from "../workspace/workspaceConfig.ts";
import { type LockWait } from "../facts/lockWait.ts";
import { timingOf } from "../recording/usage/timingOf.ts";
import type { FactsTimed } from "../recording/usage/lockTimings.contract.ts";
import type { LockTiming } from "../facts/basics/lockTiming.ts";
import type { JudgedStore } from "../facts/layout/version.ts";
import { type DalboFacts, FACTS } from "../facts/schema.ts";
import { nodeFileOps } from "./node/fileOps.ts";
import { nodeLock } from "../facts/sqlite/nodeLock.ts";
import type { Facts, StoreChoice } from "./ports.ts";

/** Something that says when to stop: the process, which hears SIGINT and SIGTERM. */
export interface Stopper {
  readonly once: (signal: "SIGINT" | "SIGTERM", listener: () => void) => unknown;
}

/** Resolves on the first of SIGINT or SIGTERM. */
export const untilStopped = (stopper: Stopper): Promise<void> =>
  new Promise((resolve) => {
    stopper.once("SIGINT", resolve);
    stopper.once("SIGTERM", resolve);
  });

/** SQLite in the judged folder: the pair's, with its held write. */
const openSqliteOver =
  (lockWait: LockWait, timing: LockTiming): Facts["openSqlite"] =>
  (judged, author) =>
    Promise.resolve(
      openSqliteStore(
        DALBO_SQLITE,
        sqliteFileSchema.parse(join(judged.folder, STORE_FILES.sqlite)),
        author,
        lockWait,
        timing,
      ),
    );

/**
 * The JSON store at the root the judged config names, its lock the store folder's (slice-003a3,
 * chosen 9): on Node's files and lock, its torn lines said through `said`.
 */
const openJson = (
  judged: JudgedStore,
  { author, held, stillCurrent }: Pick<StoreChoice, "author" | "held" | "stillCurrent">,
  given: Pick<FactsTimed, "said" | "lockWait" | "clock" | "lockTimes">,
): Promise<JsonStore<DalboFacts>> => {
  const root = judged.jsonRoot;
  return root === null
    ? Promise.reject(new Error("the JSON store is opened only at a root its judged config names"))
    : openJsonStore(
        FACTS,
        { root, lockFolder: judged.folder },
        {
          ops: nodeFileOps,
          lock: nodeLock,
          timing: timingOf(given),
          lockWait: given.lockWait,
          said: given.said,
          featureFlags: workspaceConfigAt(nodeFileOps, root).featureFlags,
          pages: PAGES,
          stillCurrent,
        },
        author,
        held,
      );
};

/** The folder's lock held while `body` runs, the folder made first when it isn't there. */
const holdingOver =
  (lockWait: LockWait, timing: LockTiming): Facts["holdingLock"] =>
  async (folder, body) => {
    await mkdir(folder, { recursive: true });
    return holdingLock(folder, body, lockWait, timing);
  };

/**
 * Evolu as parity takes it: the author's own database on its relay, read with every other author's in
 * the folder, as one store (slice-030, Design 2 as amended: item 175), with no lock of its own. With
 * no relay reached, each database holds only what its author wrote; read together, Evolu holds what it
 * was given, and no other store or command opens an author's database to make it so.
 */
const openEvoluOver =
  ({ syncWaitMs, running, clock }: FactsTimed): Facts["openEvolu"] =>
  async (judged, { author, relay }) => {
    const folder = evoluFolderSchema.parse(join(judged.folder, STORE_FILES.evolu));
    const waits = syncWaitMs === null ? {} : { syncWaitMs };
    const own = await openEvoluStore(DALBO_EVOLU, {
      folder,
      author,
      relay,
      running,
      clock,
      ...waits,
    });
    return everyEvoluStore(own, otherAuthorsIn(folder, author));
  };

/** A store opened as `choice` says, in its judged folder: `parity` is opened by `parityOver`. */
const openerOver =
  (given: FactsTimed): Facts["open"] =>
  (judged, choice) => {
    const { kind, author } = choice;
    if (kind === "sqlite") {
      return openSqliteOver(given.lockWait, timingOf(given))(judged, author);
    }
    if (kind === JSONL_FS) return openJson(judged, choice, given);
    const evoluFolder = evoluFolderSchema.parse(join(judged.folder, STORE_FILES.evolu));
    if (kind === "reader") {
      return openEvoluReader(DALBO_EVOLU, { folder: evoluFolder, author });
    }
    if (kind === "evolu") {
      const { held } = choice;
      const by = {
        folder: judged.folder,
        held,
        lock: nodeLock,
        timing: timingOf(given),
        lockWait: given.lockWait,
      };
      return openEvoluOver(given)(judged, choice).then((store) => folderLocked(store, by));
    }
    return Promise.reject(new Error("parity is opened over the stores, by parityOver"));
  };

/**
 * The stores on this machine, under one folder, each named after dalbo (storeWhere.ts): SQLite in
 * `dalbo-db.sqlite`, Evolu in `dalbo-db-evolu/` (an author's database and secret each, and the
 * group's secret), the relay in `dalbo-db-relay/`; the JSON store at the root its config names,
 * what it says of a torn line through `said`, once a command (slice-003a3, Design 3). `parity` is opened over these, by
 * `parityOver` (parity.ts), so each store is timed apart. `syncWaitMs`, an Evolu store's wait for
 * its relay, is given for tests alone (slice-022a, A17). `lockWait` goes to everything that waits
 * for a lock (slice-033, Design 1), and `lockTimes` is told what each came to (slice-033a).
 */
export const factsOver = (asGiven: FactsTimed): Facts => {
  const given: FactsTimed = { ...asGiven, said: saidOnce(asGiven.said) };
  const { stopper, lockWait } = given;
  const timing = timingOf(given);
  return {
    known: knownMigrations(DALBO_SQLITE.migrations),
    look: (folder) => lookAt(folder, lockWait, timing),
    holdingLock: holdingOver(lockWait, timing),
    make: (folder, store, author) => makeStore(folder, store, author, given),
    fillSqlite: (folder) => fillingSqlite(folder, lockWait, timing),
    makeJson,
    importing: importingInto,
    backUp: (folder, of, now) => backUp(folder, of, now, lockWait, timing),
    backups: backupsOf,
    bringUp: (folder, store, by) => bringUpIn(folder, store, by, given),
    rewriteJson: (root, by) => rewriteJson(nodeFileOps, jsonFilesAt(root), oldRowsRewriter(by)),
    readOld: (folder, store) =>
      store === "sqlite"
        ? readOldSqlite(sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite)), lockWait, timing)
        : readOldEvolu(evoluFolderSchema.parse(join(folder, STORE_FILES.evolu))),
    rebuilding: (folder) => rebuildingIn(folder),
    writeConfig,
    openSqlite: openSqliteOver(lockWait, timing),
    openJson: (judged, as) => openJson(judged, as, given),
    openEvolu: openEvoluOver(given),
    open: openerOver(given),
    authorsIn: (judged) =>
      evoluAuthorsIn(evoluFolderSchema.parse(join(judged.folder, STORE_FILES.evolu))),
    serveRelay: async (folder, port, started) => {
      const relay = await startRelay(
        relayFolderSchema.parse(join(folder, STORE_FILES.relay)),
        port,
      );
      started(relay.address);
      await untilStopped(stopper);
      await relay.stop();
    },
  };
};
