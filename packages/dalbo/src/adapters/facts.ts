import { PAGES } from "#src/pages/pagesMade.ts";
import { leftWords } from "#src/pages/templates/leftWords.ts";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { DALBO_EVOLU, evoluKeeping, folderLocked, startRelay } from "dalbo-store-evolu";
import {
  relayFolderSchema,
  JSONL_FS,
  namedOnce,
  STORE_FILES,
  type LockHold,
  lockedOver,
  type Locking,
  type LockWait,
  type LockTiming,
  type JsonRoot,
  type StoreFolder,
  FACTS,
} from "dalbo-facts";
import {
  DALBO_SQLITE,
  knownMigrations,
  nodeLock,
  nodePagesLock,
  sqliteKeeping,
} from "dalbo-store-sqlite";
import { holdingLockBy } from "#src/facts/layout/lock.ts";
import { configOf, isThereIn, lookAt } from "#src/adapters/opening/look.ts";
import { importingInto, makeJson, writeConfig } from "#src/adapters/opening/make.ts";
import { backupsOf } from "#src/facts/layout/backup.ts";
import { jsonKeeping, saidOnce } from "dalbo-store-json";
import type { PagesKeeping, PagesStore } from "#src/facts/layout/keeping.ts";
import { configOver } from "#src/workspace/workspaceConfig.ts";
import { FEATURE_FLAGS } from "#src/workspace/sections/featureFlags.ts";
import { nodeConfigFiles } from "#src/adapters/node/configFiles.ts";
import { evoluKeepingsBy } from "#src/adapters/node/kept/evoluIn.ts";
import { relayCopiedWithin } from "#src/adapters/node/kept/relayCopied.ts";
import { wholeRunBy } from "#src/adapters/node/migrating/storesToMigrate.ts";
import { rewriteFilesFor } from "#src/adapters/node/migrating/rewriteFiles.ts";
import { takersOver } from "#src/adapters/node/storeTakers.ts";
import { timingOf } from "#src/recording/usage/timingOf.ts";
import type { FactsTimed } from "#src/recording/usage/lockTimings.contract.ts";
import type { JudgedStore } from "#src/facts/layout/version.ts";
import { nodeFileOps } from "#src/adapters/node/fileOps.ts";
import { pagesOpenedBy } from "#src/adapters/opening/pagesOpened.ts";
import { inFolderBy } from "#src/adapters/opening/inFolder.ts";
import { failedWhereOf } from "#src/adapters/opening/failedWhere.ts";
import { writeNotesBy } from "#src/adapters/opening/writeNotes.ts";
import type { Facts, FactsApart, JsonChoice } from "./folderPorts.ts";

/** What a person, or a computer, stops a program with. */
export type StopSignal = "SIGINT" | "SIGTERM";

/** Something that says when to stop: the process, which hears SIGINT and SIGTERM. */
export interface Stopper {
  readonly once: (signal: StopSignal, listener: () => void) => void;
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
    namedOnce(timing, () =>
      sqliteKeeping(DALBO_SQLITE, { lockWait, timing })(judged.folder).opened(author),
    );

type JsonGiven = Pick<FactsTimed, "said" | "lockWait" | "clock" | "lockTimes" | "naming" | "part">;

/** Where one is: its root, and the store folder whose lock it takes. */
interface JsonAt extends Pick<JudgedStore, "folder"> {
  readonly root: JsonRoot;
}

/** The JSON store at `root` looked after, its lock `folder`'s (slice-003a3, chosen 9): on Node's files and lock, its torn lines said through `said`. */
const jsonAt = (
  { folder, root }: JsonAt,
  { held, stillCurrent }: Pick<JsonChoice, "held" | "stillCurrent">,
  given: JsonGiven,
): PagesKeeping => {
  const configAt = configOver(nodeConfigFiles, given.said);
  return jsonKeeping(
    FACTS,
    {
      ops: nodeFileOps,
      lock: nodeLock,
      pagesLock: nodePagesLock,
      timing: timingOf(given),
      lockWait: given.lockWait,
      said: given.said,
      featureFlags: () => configAt({ root, folder }).read(FEATURE_FLAGS),
      pages: PAGES,
      leftWords,
      stillCurrent,
      isFolder: (at) => existsSync(at),
      madeFolder: async (at) => {
        await mkdir(at, { recursive: true });
      },
    },
    { root, held },
  )(folder);
};

/** The JSON store looked after under a hold: nothing else can have moved it on. */
const jsonInBy =
  (given: JsonGiven): Facts["jsonIn"] =>
  (folder, root, held) =>
    jsonAt({ folder, root }, { held, stillCurrent: () => Promise.resolve() }, given);

/** The JSON store opened at the root the judged config names. */
const openJson = (
  { folder, recordsFolder: root }: JudgedStore,
  choice: JsonChoice,
  given: JsonGiven,
): Promise<PagesStore> =>
  root === null
    ? Promise.reject(new Error("the JSON store is opened only at a root its judged config names"))
    : jsonAt({ folder, root }, choice, given).opened(choice.author);

/** The folder's lock held while `body` runs, the folder made first when it isn't there. */
const holdingOver =
  (lockWait: LockWait, timing: LockTiming): Facts["holdingLock"] =>
  async (folder, body) => {
    await mkdir(folder, { recursive: true });
    return holdingLockBy(nodeLock)(folder, body, lockWait, timing);
  };

/**
 * Evolu as parity takes it: the author's own database on its relay, read with every other author's in
 * the folder, as one store (slice-030, Design 2 as amended: item 175), with no lock of its own. With
 * no relay reached, each database holds only what its author wrote; read together, Evolu holds what it
 * was given, and no other store or command opens an author's database to make it so.
 */
const openEvoluOver =
  ({ syncWaitMs, running, clock, lockWait }: FactsTimed): Facts["openEvolu"] =>
  (judged, { author, relay }) => {
    const waits = syncWaitMs === null ? {} : { syncWaitMs };
    const evoluIn = evoluKeeping(DALBO_EVOLU, { relay, running, clock, lockWait, ...waits });
    return evoluIn(judged.folder).opened(author);
  };

/** What the folder's lock is taken by, under `held` where it's given. */
const lockingBy =
  (given: FactsTimed) =>
  (folder: StoreFolder, held: LockHold | null): Locking => ({
    folder,
    held,
    lock: nodeLock,
    timing: timingOf(given),
    lockWait: given.lockWait,
  });

/** A store opened as `choice` says, in its judged folder: `parity` is opened by `parityOver`. */
const openerOver =
  (given: FactsTimed): Facts["open"] =>
  (judged, choice) => {
    const { kind, author } = choice;
    if (kind === "sqlite") {
      return openSqliteOver(given.lockWait, timingOf(given))(judged, author);
    }
    if (kind === JSONL_FS) return openJson(judged, choice, given);
    if (kind === "evolu") {
      const by = lockingBy(given)(judged.folder, choice.held);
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
export const factsOver = (asGiven: FactsTimed): FactsApart => {
  const given: FactsTimed = { ...asGiven, said: saidOnce(asGiven.said) };
  const { stopper, lockWait } = given;
  const timing = timingOf(given);
  const sqliteIn = sqliteKeeping(DALBO_SQLITE, { lockWait, timing });
  const known = knownMigrations(DALBO_SQLITE.migrations);
  const evolus = evoluKeepingsBy(given);
  const rewriteFiles = rewriteFilesFor(known);
  const openTheJson: Facts["openJson"] = (judged, as) => openJson(judged, as, given);
  const making = { ...evolus, sqliteIn, rewriteFiles, relayCopied: relayCopiedWithin(lockWait) };
  return {
    ...takersOver(making, timing),
    known,
    configOf,
    configAt: configOver(nodeConfigFiles, given.said),
    look: lookAt,
    inFolder: inFolderBy(sqliteIn),
    holdingLock: holdingOver(lockWait, timing),
    lockedIn: (folder, held) => lockedOver(lockingBy(given)(folder, held)),
    writeNotesIn: writeNotesBy(given, nodeFileOps),
    makeJson,
    isThere: isThereIn,
    importing: importingInto,
    backups: backupsOf,
    ...wholeRunBy({ ...making, timing, jsonIn: jsonInBy(given) }, known),
    writeConfig,
    openSqlite: openSqliteOver(lockWait, timing),
    openJson: openTheJson,
    failedWhere: failedWhereOf,
    openPages: pagesOpenedBy(openTheJson),
    openEvolu: openEvoluOver(given),
    open: openerOver(given),
    everyRow: ({ folder }, store) =>
      (store === "sqlite" ? sqliteIn(folder) : evolus.evoluIn(folder)).everyRow(),
    serveRelay: async (folder, port, started) => {
      const relay = await startRelay(
        relayFolderSchema.parse(join(folder, STORE_FILES.relay)),
        port,
      );
      // Listening before it says it's there: a stop that came between the two would end it with no row kept.
      const stopped = untilStopped(stopper);
      started(relay.address);
      await stopped;
      await relay.stop();
    },
  };
};
