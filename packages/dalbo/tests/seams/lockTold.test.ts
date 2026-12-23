import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it } from "vitest";
import { tempFolder } from "dalbo-vitest-preset";
import { nodeLock } from "../../src/facts/sqlite/nodeLock.ts";
import { realClock } from "../../src/facts/basics/clock.ts";
import { holdLock } from "../../src/facts/json/lockHeld.ts";
import { StoreLocked } from "../../src/facts/json/storeLocked.ts";
import { holdingLock } from "../../src/facts/layout/lock.ts";
import { readMigrations } from "../../src/facts/layout/migrations.ts";
import { TEN_SECONDS } from "../../src/facts/lockWait.ts";
import { readOldSqlite, sqliteRowsIn } from "../../src/facts/migrating/readOld.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { holdingSqlite } from "../../src/facts/sqliteFile.ts";
import { DALBO_SQLITE, makeSqliteStore, openSqliteStore } from "../../src/facts/sqliteStore.ts";
import type { SqliteFile } from "../../src/facts/sqliteStore.ts";
import type { HeldLock } from "../../src/facts/basics/lockTiming.ts";
import { type StoreFolder, storeFolderSchema } from "../../src/facts/storeWhere.ts";
import type {
  HoldingFolderLockTimed,
  ReadOldSqliteTimed,
  SqliteRowsInTimed,
} from "../../src/recording/usage/lockTimings.contract.ts";
import type {
  HoldingSqliteTimed,
  MakeSqliteStoreTimed,
  OpenSqliteStoreTimed,
} from "../../src/facts/sqlite/given.ts";
import { waitOf } from "../helpers/locks/memoryLock.ts";
import { killedWithOpen, type Other, sqliteHeld } from "../helpers/locks/otherProcess.ts";
import { passedIn } from "../helpers/locks/passedIn.ts";
import { takenLocks } from "../helpers/locks/takenLocks.ts";
import { NODE_TIMING } from "../helpers/locks/timed.ts";
import { sliceAddedFact } from "../helpers/sliceFacts.ts";
import { lockHolder, sqliteIn } from "../helpers/sqlite/sqliteFiles.ts";

/**
 * T-TOLD (slice-033a's contract, its first bullets; cl-rv1's verification): whatever waits for a lock tells the same
 * story of it, over real files with another process holding. Had: one wait, one hold. Refused: one wait, no less than
 * the one given, then `refused`, once, naming that lock. One that takes no write lock and isn't busy tells nothing. No
 * time has an upper limit here.
 */

const WAIT = 200;
const AUTHOR = agentSchema.parse("agent-a");

// By the contract's types, each its own with the timing last.
const [open, make, holding]: [OpenSqliteStoreTimed, MakeSqliteStoreTimed, HoldingSqliteTimed] = [
  openSqliteStore,
  makeSqliteStore,
  holdingSqlite,
];
const holdingFolder: HoldingFolderLockTimed = holdingLock;
const readOld: ReadOldSqliteTimed = readOldSqlite;
const rowsIn: SqliteRowsInTimed = sqliteRowsIn;

/** A store folder, SQLite's store made in it, untold; or its file with no table yet, for a migration to make them. */
interface Place {
  readonly folder: StoreFolder;
  readonly file: SqliteFile;
}
const placeOf = ({ unmade = false }: Pick<Taker, "unmade">): Place => {
  const folder = storeFolderSchema.parse(tempFolder("dalbo-test-"));
  const file = sqliteIn(folder);
  if (unmade) {
    using db = new DatabaseSync(file);
    db.exec("PRAGMA journal_mode = WAL");
  } else makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  return { folder, file };
};

/** Times told to a list, with Node's clock: a clock too, for those given one in the timing's place till the build. */
const timed = () => {
  const { times, told } = takenLocks();
  return { timing: { ...realClock, clock: realClock, times }, told };
};
type Timed = ReturnType<typeof timed>["timing"];

const ends = (): void => {};
const BROKE = new Error("the body broke");
const fails = (): never => {
  throw BROKE;
};
/** What's done under a lock: something that ends, or something that throws. */
type Body = () => void;

/** One that waits for a lock: what it is, which lock, what holds it off, and itself, run once. */
interface Taker {
  readonly name: string;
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
  readonly run: (at: Place, timing: Timed, body: Body, ms: number) => Promise<unknown>;
}

const openedAt = ({ file }: Place, timing: Timed, ms: number) =>
  open(DALBO_SQLITE, file, AUTHOR, waitOf(ms), timing);
const withStore = async (
  at: Place,
  timing: Timed,
  ms: number,
  use: (store: ReturnType<typeof openedAt>) => Promise<unknown>,
): Promise<void> => {
  await using store = openedAt(at, timing, ms);
  await use(store);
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
    run: ({ file }, timing, _body, ms) => readMigrations(file, waitOf(ms), timing),
  },
  {
    name: "sqliteRowsIn",
    lock: "sqlite",
    takes: false,
    heldBy: "file",
    body: false,
    run: ({ file }, timing, _body, ms) =>
      Promise.resolve().then(() => rowsIn(file, waitOf(ms), timing)),
  },
  {
    // It reads a copy of its own, which nothing can hold.
    name: "readOldSqlite",
    lock: "sqlite",
    takes: false,
    heldBy: null,
    body: false,
    run: ({ file }, timing, _body, ms) => readOld(file, waitOf(ms), timing),
  },
];

const others: Other[] = [];
afterEach(async () => {
  await Promise.all(others.splice(0).map((other) => other.letGo()));
});
const heldOff = async (at: Place, how: Taker["heldBy"]): Promise<void> => {
  if (how === "folder") {
    const { release } = await lockHolder(at.folder);
    others.push({ pid: 0, letGo: release });
  } else if (how === "killed") {
    await killedWithOpen(at.file);
    others.push(await sqliteHeld(at.file, "file"));
  } else if (how !== null) others.push(await sqliteHeld(at.file, how));
};

const HAD = (lock: HeldLock) => ["waited", "held"].map((what) => ({ what, lock }));
const partsOf = (told: ReturnType<typeof timed>["told"]) =>
  told.map(({ what, lock }) => ({ what, lock }));

const named = (takers: readonly Taker[]) => takers.map((taker) => [taker.name, taker] as const);

describe("T-TOLD: each that waits for a lock tells it (slice-033a)", () => {
  it.each(named(TAKERS))("%s, had at once", async (_name, taker) => {
    const { timing, told } = timed();
    await taker.run(placeOf(taker), timing, ends, 10_000);
    expect(partsOf(told)).toEqual(taker.takes ? HAD(taker.lock) : []);
    for (const { ms } of told) expect(ms).toBeGreaterThanOrEqual(0);
    expect(told.every(({ ms }) => Number.isInteger(ms))).toBe(true);
  });

  it.each(named(TAKERS.filter(({ heldBy }) => heldBy !== null)))(
    "%s, held off past its wait",
    async (_name, taker) => {
      const at = placeOf(taker);
      await heldOff(at, taker.heldBy);
      const { timing, told } = timed();
      await expect(taker.run(at, timing, ends, WAIT)).rejects.toBeInstanceOf(StoreLocked);
      expect(partsOf(told)).toEqual([
        { what: "waited", lock: taker.lock },
        { what: "refused", lock: taker.lock },
      ]);
      expect(told[0]?.ms).toBeGreaterThanOrEqual(WAIT);
    },
  );

  it.each(named(TAKERS.filter(({ body }) => body)))(
    "%s, its body throwing",
    async (_name, taker) => {
      const { timing, told } = timed();
      await expect(taker.run(placeOf(taker), timing, fails, 10_000)).rejects.toBe(BROKE);
      expect(partsOf(told)).toEqual(HAD(taker.lock));
    },
  );
});
