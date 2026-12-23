import { NODE_TIMING } from "../../../helpers/locks/timed.ts";
import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as sleep } from "node:timers/promises";
import { Before, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { NO_REPO_ID } from "../../../../src/commands/storeAccess.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import { factTypeNameSchema } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  migrationsFolderSchema,
  openSqliteStore,
} from "../../../../src/facts/sqliteStore.ts";
import { tableNameOf } from "../../../../src/facts/sqliteTables.ts";
import { storeFolderSchema } from "../../../../src/facts/storeWhere.ts";
import { MAINTAINER, type Scenario, setStore } from "../../../helpers/featureWorld.ts";
import { killedWithOpen, sqliteHeld } from "../../../helpers/locks/otherProcess.ts";
import { storeOf } from "../../../helpers/realDalbo.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";
import { lockHolder, sqliteIn } from "../../../helpers/sqlite/sqliteFiles.ts";
import { heldBy, letGo } from "./holders.ts";

/**
 * slice-033's scenarios about a lock another dalbo holds (its contract, cases 1 to 3, 13, 17, 18 and 21):
 * a second process takes it and says so before any command starts, and lets go when told, so nothing
 * here waits a time and hopes.
 */

// Which sets a scenario is about, beside `@parity`, `@one-store` and `@trio`: those with SQLite; those with
// Evolu; those whose writes take the folder's lock, every one but SQLite alone.
Before((world: Scenario) => {
  const set = setStore();
  const about = (tag: string): boolean => world.tagsMatch([tag]) !== null;
  if (about("@holds-sqlite") && set !== "sqlite" && set !== "parity") world.context.skip();
  if (about("@holds-evolu") && set !== "evolu" && set !== "parity") world.context.skip();
  if (about("@folder-locked") && set === "sqlite") world.context.skip();
  return Promise.resolve();
});

const sqliteOf = (world: Scenario): string => sqliteIn(storeOf(world.folder));

Given(/^dalbo waits (\d+) ms for a lock$/u, (world: Scenario, ms: string) => {
  world.setForCommands("TEST_DALBO_LOCK_WAIT_MS", ms);
});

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
  async (world: Scenario, command: string) => {
    const running = world.runAsAsked(command);
    await sleep(2000);
    await letGo(world);
    await running;
  },
);

/** SQLite's store as a dalbo one migration behind made it, holding `slice`, then set up by `init`. */
Given(
  /^SQLite's store is a migration behind, holding (slice-\d+)$/u,
  async (world: Scenario, slice: string) => {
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
  },
);

Given(/^SQLite has lost its (\w+) table$/u, (world: Scenario, kind: string) => {
  const db = new DatabaseSync(sqliteOf(world));
  db.exec(`DROP TABLE "${tableNameOf(factTypeNameSchema.parse(kind))}"`);
  db.close();
});

// The error whole, as a bug is to be read: its own line, and where it was thrown.
Then("it says the error and its stack on stderr", (world: Scenario) => {
  expect(world.ran.stderr).toMatch(/no such table/u);
  expect(world.ran.stderr).toMatch(/^\s+at .+:\d+:\d+\)?$/mu);
});
