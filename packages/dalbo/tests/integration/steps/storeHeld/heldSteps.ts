import { NODE_TIMING, sliceAddedFact } from "dalbo-facts/shared-test";
import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as sleep } from "node:timers/promises";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { NO_REPO_ID } from "../../../../src/commands/storeAccess.ts";
import {
  TEN_SECONDS,
  factId,
  factTypeNameSchema,
  agentSchema,
  realClock,
  sliceIdSchema,
  STORE_FILES,
  storeFolderSchema,
} from "dalbo-facts";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "dalbo-store-evolu";
import { nodeProcesses } from "#src/adapters/node.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  migrationsFolderSchema,
  openSqliteStore,
  type SqliteFile,
  tableNameOf,
} from "dalbo-store-sqlite";
import { MAINTAINER, type Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema } from "#tests/helpers/featureWords.ts";
import { manySchema, reading, wordsOf } from "#tests/integration/steps/reading.ts";
import { killedWithOpen, sqliteHeld } from "../../../helpers/locks/otherProcess.ts";
import { storeOf } from "../../../helpers/realDalbo.ts";
import { lockHolder } from "../../../helpers/locks/lockHolder.ts";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { heldBy, letGo } from "./holders.ts";

/**
 * slice-033's scenarios about a lock another dalbo holds (its contract, cases 1 to 3, 13, 17, 18 and 21):
 * a second process takes it and says so before any command starts, and lets go when told, so nothing
 * here waits a time and hopes. And stores as no command leaves them, written by hand.
 */

const sqliteOf = (world: Scenario): SqliteFile => sqliteIn(storeOf(world.folder));

Given(
  /^dalbo waits (\d+) ms for a lock$/u,
  reading(wordsOf([manySchema]), (world, ms) => {
    world.setForCommands("TEST_DALBO_LOCK_WAIT_MS", String(ms));
  }),
);

Given("another dalbo holds SQLite's file", async (world: Scenario) => {
  heldBy(world, await sqliteHeld(sqliteOf(world), "file"));
});

Given("another dalbo has SQLite's file open, holding no lock", async (world: Scenario) => {
  heldBy(world, await sqliteHeld(sqliteOf(world), "open"));
  // An empty `-wal` is looked at another way, which wouldn't show the fault this is for.
  expect(statSync(`${sqliteOf(world)}-wal`).size).toBeGreaterThan(0);
});

Given("another dalbo is writing to SQLite", async (world: Scenario) => {
  heldBy(world, await sqliteHeld(sqliteOf(world), "writing"));
});

Given("another dalbo holds the store's folder", async (world: Scenario) => {
  const lock = await lockHolder(storeFolderSchema.parse(storeOf(world.folder)));
  heldBy(world, { pid: 0, letGo: lock.release });
});

Given("a dalbo was killed with SQLite open", async (world: Scenario) => {
  const file = sqliteOf(world);
  await killedWithOpen(file);
  expect({ wal: existsSync(`${file}-wal`), shm: existsSync(`${file}-shm`) }).toEqual({
    wal: true,
    shm: true,
  });
});

When("the other dalbo lets go", async (world: Scenario) => {
  await letGo(world);
});

// Two seconds is the time it's held for, not a time to be ready in: a slow machine only waits longer.
When(
  /^I run "(.*)" and the other dalbo lets go 2 s later$/u,
  reading(wordsOf([commandSchema]), async (world, command) => {
    const running = world.runAsAsked(command);
    await sleep(2000);
    await letGo(world);
    await running;
  }),
);

/** SQLite's store as a dalbo one migration behind made it, holding `slice`, then set up by `init`. */
Given(
  /^SQLite's store is a migration behind, holding (slice-\d+)$/u,
  reading(wordsOf([sliceIdSchema]), async (world, slice) => {
    const folder = storeOf(world.folder);
    await rm(folder, { recursive: true, force: true });
    await mkdir(folder, { recursive: true });
    const older = world.path("older-migrations");
    await cp(DALBO_SQLITE.migrations, older, { recursive: true });
    const last = (await readdir(older)).filter((name) => /^\d{14}_/u.test(name)).toSorted();
    await rm(join(older, last.at(-1) ?? ""), { recursive: true });
    const schema = { ...DALBO_SQLITE, migrations: migrationsFolderSchema.parse(older) };
    const file = sqliteIn(folder);
    makeSqliteStore(schema, file, TEN_SECONDS, NODE_TIMING);
    {
      const author = agentSchema.parse(MAINTAINER);
      await using store = openSqliteStore(schema, file, author, TEN_SECONDS, NODE_TIMING);
      await store.write([
        sliceAddedFact({ repoId: NO_REPO_ID, sliceId: slice, sliceName: "from before" }),
      ]);
    }
    await world.setUp(`pnpm dalbo init --store sqlite --author ${MAINTAINER}`);
  }),
);

Given(
  /^SQLite has lost its (\w+) table$/u,
  reading(wordsOf([factTypeNameSchema]), (world, kind) => {
    const db = new DatabaseSync(sqliteOf(world));
    db.exec(`DROP TABLE "${tableNameOf(kind)}"`);
    db.close();
  }),
);

// The error whole, as a bug is to be read: its own line, and where it was thrown.
Then("it says the error and its stack on stderr", (world: Scenario) => {
  expect(world.ran.stderr).toMatch(/no such table/u);
  expect(world.ran.stderr).toMatch(/^\s+at .+:\d+:\d+\)?$/mu);
});

// A fact no command writes: one with no author, as only a store written by hand holds.
Given("SQLite holds a slice with no author", async (world: Scenario) => {
  const folder = storeOf(world.folder);
  await mkdir(folder, { recursive: true });
  const store = openSqliteStore(DALBO_SQLITE, sqliteIn(folder), null, TEN_SECONDS, NODE_TIMING);
  await store.write([sliceAddedFact({ sliceId: "slice-009" })]);
  await store[Symbol.asyncDispose]();
});

// One fact under two authors, as no command writes it (cl-rp1's 8): since slice-003a2a the author
// is in the id, so the same words by two authors are two rows; one id under two is kept rows only,
// each store keeping the first author's id directly.
Given(
  /^slice-001 has been written as ([\w-]+)'s to SQLite and as ([\w-]+)'s to Evolu$/u,
  reading(wordsOf([agentSchema, agentSchema]), async (world, first, second) => {
    const folder = storeOf(world.folder);
    await mkdir(folder, { recursive: true });
    const fact = sliceAddedFact({ sliceName: "first" });
    const id = await factId(fact, first);
    const sqlite = openSqliteStore(DALBO_SQLITE, sqliteIn(folder), first, TEN_SECONDS, NODE_TIMING);
    await sqlite.keep([{ id, author: first, fact }]);
    await sqlite[Symbol.asyncDispose]();
    const evolu = await openEvoluStore(DALBO_EVOLU, {
      folder: evoluFolderSchema.parse(join(folder, STORE_FILES.evolu)),
      author: second,
      relay: world.relay,
      clock: realClock,
      running: nodeProcesses.running,
    });
    await evolu.keep([{ id, author: second, fact }]);
    await evolu[Symbol.asyncDispose]();
  }),
);
