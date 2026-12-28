import { DatabaseSync } from "node:sqlite";
import {
  agentSchema,
  type HeldLock,
  holdLock,
  type StoreFolder,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import { NODE_TIMING, sliceAddedFact, waitOf } from "dalbo-facts/shared-test";
import {
  DALBO_SQLITE,
  holdingSqlite,
  type HoldingSqliteTimed,
  makeSqliteStore,
  type MakeSqliteStoreTimed,
  nodeLock,
  openSqliteStore,
  type OpenSqliteStoreTimed,
  type ReadMigrationsTimed,
  type SqliteFile,
  sqliteKeeping,
} from "dalbo-store-sqlite";
import { sqliteIn, readMigrations } from "dalbo-store-sqlite/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { holdingLockBy } from "#src/facts/layout/lock.ts";
import { readOldSqlite, sqliteRowsIn } from "#src/facts/migrating/readOld.ts";
import type { HoldingFolderLockTimed } from "#src/recording/usage/lockTimings.contract.ts";
import { passedIn } from "#tests/helpers/locks/passedIn.ts";
import type { Timed } from "#tests/helpers/locks/timed.ts";

/** Everything that waits for a lock, for T-TOLD (`lockTold.test.ts`): each run once, at a place of its own. */

const AUTHOR = agentSchema.parse("agent-a");
// By the contract's types, each its own with the timing last.
const [open, make, holding]: [OpenSqliteStoreTimed, MakeSqliteStoreTimed, HoldingSqliteTimed] = [
  openSqliteStore,
  makeSqliteStore,
  holdingSqlite,
];
const holdingFolder: HoldingFolderLockTimed = holdingLockBy(nodeLock);
const readList: ReadMigrationsTimed = readMigrations;
/** SQLite's store in any folder, as `adapters` gives it, waiting this long and told of here. */
const keptWith = (timing: Timed, ms: Ms) =>
  sqliteKeeping(DALBO_SQLITE, { lockWait: waitOf(ms), timing });

/** A store folder, SQLite's store made in it, untold; or its file with no table yet, for a migration to make them. */
interface Place {
  readonly folder: StoreFolder;
  readonly file: SqliteFile;
}
const placeOf = ({ unmade }: Pick<Taker, "unmade">): Place => {
  const folder = storeFolderSchema.parse(tempFolder("dalbo-test-"));
  const file = sqliteIn(folder);
  if (unmade === true) {
    using db = new DatabaseSync(file);
    db.exec("PRAGMA journal_mode = WAL");
  } else makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  return { folder, file };
};

type Ms = Parameters<typeof waitOf>[0];
/** What's done under a lock: something that ends, or something that throws. */
type Body = () => void;

type TakerName =
  | "holdLock"
  | "holdingLock"
  | "a hold passed in, told once"
  | "openSqliteStore"
  | "a write"
  | "a held write"
  | "exclusive, two writes in it"
  | "a list"
  | "makeSqliteStore"
  | "holdingSqlite"
  | "readMigrations"
  | "sqliteRowsIn"
  | "readOldSqlite";

/** One that waits for a lock: what it is, which lock, what holds it off, and itself, run once. */
interface Taker {
  readonly name: TakerName;
  readonly lock: HeldLock;
  /** Whether it takes the lock to hold: a read that isn't busy tells nothing. */
  readonly takes: boolean;
  /** Whether its file has no table yet: a migration with nothing to make takes no lock. */
  readonly unmade?: boolean;
  /**
   * What another process does to hold it off; null where nothing can. `killed` is the file held after a dalbo was
   * killed with it open, its `-shm` left: the one state that holds off a look at the migrations (slice-033's C5).
   */
  readonly heldBy: "folder" | "file" | "writing" | "killed" | null;
  /** Whether it runs a body of the caller's. */
  readonly body: boolean;
  readonly run: (at: Place, timing: Timed, body: Body, ms: Ms) => Promise<unknown>;
}

const openedAt = ({ file }: Place, timing: Timed, ms: Ms) =>
  open(DALBO_SQLITE, file, AUTHOR, waitOf(ms), timing);
const withStore = async (
  at: Place,
  timing: Timed,
  ms: Ms,
  act: (store: ReturnType<typeof openedAt>) => Promise<unknown>,
): Promise<void> => {
  await using store = openedAt(at, timing, ms);
  await act(store);
};
const ONE = sliceAddedFact({ sliceId: "slice-001" });

const TAKERS: readonly Taker[] = [
  {
    name: "holdLock",
    lock: "folder",
    takes: true,
    heldBy: "folder",
    body: true,
    run: ({ folder }, timing, body, ms) =>
      holdLock(nodeLock, timing, folder, () => Promise.resolve().then(body), waitOf(ms)),
  },
  {
    name: "holdingLock",
    lock: "folder",
    takes: true,
    heldBy: "folder",
    body: true,
    run: ({ folder }, timing, body, ms) =>
      holdingFolder(folder, () => Promise.resolve().then(body), waitOf(ms), timing),
  },
  {
    name: "a hold passed in, told once",
    lock: "folder",
    takes: true,
    heldBy: "folder",
    body: true,
    run: ({ folder }, timing, body, ms) => passedIn(folder, timing, body, waitOf(ms)),
  },
  {
    name: "openSqliteStore",
    lock: "sqlite",
    takes: false,
    heldBy: "file",
    body: false,
    run: (at, timing, _body, ms) => withStore(at, timing, ms, () => Promise.resolve()),
  },
  {
    name: "a write",
    lock: "sqlite",
    takes: true,
    heldBy: "writing",
    body: false,
    run: (at, timing, _body, ms) => withStore(at, timing, ms, (store) => store.write([ONE])),
  },
  {
    name: "a held write",
    lock: "sqlite",
    takes: true,
    heldBy: "writing",
    body: true,
    run: (at, timing, body, ms) =>
      withStore(at, timing, ms, (store) =>
        store.writeHeld([ONE], () => Promise.resolve().then(body)),
      ),
  },
  {
    name: "exclusive, two writes in it",
    lock: "sqlite",
    takes: true,
    heldBy: "writing",
    body: true,
    run: (at, timing, body, ms) =>
      withStore(at, timing, ms, (store) =>
        store.exclusive(async () => {
          await store.write([ONE]);
          await store.write([sliceAddedFact({ sliceId: "slice-002" })]);
          body();
        }),
      ),
  },
  {
    name: "a list",
    lock: "sqlite",
    takes: false,
    heldBy: null,
    body: false,
    run: (at, timing, _body, ms) => withStore(at, timing, ms, (store) => store.list("sliceAdded")),
  },
  {
    name: "makeSqliteStore",
    unmade: true,
    lock: "sqlite",
    takes: true,
    heldBy: "writing",
    body: false,
    run: ({ file }, timing, _body, ms) =>
      Promise.resolve().then(() => {
        make(DALBO_SQLITE, file, waitOf(ms), timing);
      }),
  },
  {
    name: "holdingSqlite",
    lock: "sqlite",
    takes: true,
    heldBy: "writing",
    body: true,
    run: ({ file }, timing, body, ms) =>
      Promise.resolve().then(() => {
        holding(file, waitOf(ms).ms(), body, timing);
      }),
  },
  {
    name: "readMigrations",
    lock: "sqlite",
    takes: false,
    heldBy: "killed",
    body: false,
    run: ({ file }, timing, _body, ms) => readList(file, waitOf(ms), timing),
  },
  {
    name: "sqliteRowsIn",
    lock: "sqlite",
    takes: false,
    heldBy: "file",
    body: false,
    run: ({ folder }, timing, _body, ms) => sqliteRowsIn(keptWith(timing, ms)(folder)),
  },
  {
    // It reads a copy of its own, which nothing can hold.
    name: "readOldSqlite",
    lock: "sqlite",
    takes: false,
    heldBy: null,
    body: false,
    run: ({ folder }, timing, _body, ms) => readOldSqlite(folder, keptWith(timing, ms)),
  },
];

export { type Place, placeOf, type Taker, TAKERS };
