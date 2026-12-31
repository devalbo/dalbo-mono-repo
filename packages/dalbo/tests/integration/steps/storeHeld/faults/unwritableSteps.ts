import { chmod } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { filePathSchema, sliceNameSchema, STORE_FILES, storeFolderSchema } from "dalbo-facts";
import { evoluFolderSchema } from "dalbo-store-evolu";
import { readOnly } from "dalbo-facts/shared-test";
import { MAINTAINER, type Scenario } from "#tests/helpers/featureWorld.ts";
import { reading, saidSchema, wordsOf } from "#tests/integration/steps/reading.ts";
import { rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { lockHolder } from "#tests/helpers/locks/lockHolder.ts";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";

/**
 * A store part of which can't be written (slice-031a, item 54): one file, or the folder with its files
 * left as they were. Each is made as it was as the scenario ends.
 */

const FILE = String.raw`(dalbo-db\.sqlite(?:-shm)?|dalbo-store\.lock)`;
const fileSchema = wordsOf([filePathSchema]);

Given(
  new RegExp(`^the store's ${FILE} is read-only$`, "u"),
  reading(fileSchema, async (world, file) => {
    const held = join(storeOf(world.folder), file);
    await world.lockAlone(filePathSchema.parse(held));
  }),
);

Given("the store's folder is read-only, its files not", async (world: Scenario) => {
  const folder = storeOf(world.folder);
  // One there already is all SQLite needs: it's making one that the folder refuses.
  expect(existsSync(`${sqliteIn(folder)}-shm`)).toBe(false);
  await world.lockAlone(folder);
});

// The lock's file is made as it's first taken, which a set with SQLite alone hasn't done.
Given("another dalbo has held the store's folder, and let it go", async (world: Scenario) => {
  const lock = await lockHolder(storeFolderSchema.parse(storeOf(world.folder)));
  await lock.release();
});

When(
  new RegExp(`^the store's ${FILE} is made writable again$`, "u"),
  reading(fileSchema, async (world, file) => {
    await chmod(join(storeOf(world.folder), file), 0o644);
  }),
);

When("the store's folder is made writable again", async (world: Scenario) => {
  await chmod(storeOf(world.folder), 0o755);
});

// The whole of it, on whichever store the set has (slice-031d): its folder, and the JSON store's root where there is one.
Given("the store is read-only", async (world: Scenario) => {
  await world.lock(storeOf(world.folder));
  const root = rootOf(world.folder);
  if (existsSync(root)) await world.lock(root);
});

Given("the store is made writable again", async (world: Scenario) => {
  await world.unlock();
});

Then("SQLite has left nothing beside its file", (world: Scenario) => {
  const file = sqliteIn(storeOf(world.folder));
  expect({ wal: existsSync(`${file}-wal`), shm: existsSync(`${file}-shm`) }).toStrictEqual({
    wal: false,
    shm: false,
  });
});

// A refusal as ALL-09b or ALL-09a makes it, then the store as it was: their advice followed (rule
// 11). SQLite's file alone (ALL-09c), or Evolu's folder, whose database is encrypted (slice-003a1).
Given(
  /^a slice add of "(.+)" has been refused, (SQLite's file|the store's Evolu folder) read-only, then made writable again$/u,
  reading(wordsOf([sliceNameSchema, saidSchema]), async (world, name, what) => {
    const sqlite = world.path(join("store", STORE_FILES.sqlite));
    const evolu = evoluFolderSchema.parse(world.path(join("store", STORE_FILES.evolu)));
    await chmod(sqlite, what === "SQLite's file" ? 0o444 : 0o644);
    const restoring =
      what === "SQLite's file" ? Promise.resolve(() => chmod(sqlite, 0o644)) : readOnly(evolu);
    const writable = await restoring;
    const refused = await world.run(`pnpm dalbo slice add --name "${name}" --author ${MAINTAINER}`);
    expect(refused.code).toBe(2);
    await writable();
  }),
);
