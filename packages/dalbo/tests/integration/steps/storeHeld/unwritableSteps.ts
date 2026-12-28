import { chmod } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { filePathSchema, storeFolderSchema } from "dalbo-facts";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { rootOf } from "../../../helpers/jsonStoreHeld.ts";
import { storeOf } from "../../../helpers/realDalbo.ts";
import { lockHolder } from "../../../helpers/locks/lockHolder.ts";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";

/**
 * A store part of which can't be written (slice-031a, item 54): one file, or the folder with its files
 * left as they were. Each is made as it was as the scenario ends.
 */

const FILE = String.raw`(dalbo-db\.sqlite(?:-shm)?|dalbo-store\.lock)`;

Given(
  new RegExp(`^the store's ${FILE} is read-only$`, "u"),
  async (world: Scenario, file: string) => {
    await world.lockAlone(filePathSchema.parse(join(storeOf(world.folder), file)));
  },
);

Given("the store's folder is read-only, its files not", async (world: Scenario) => {
  const folder = storeOf(world.folder);
  // One there already is all SQLite needs: it's making one that the folder refuses.
  expect(existsSync(`${sqliteIn(folder)}-shm`)).toBe(false);
  await world.lockAlone(folder);
});

// The lock's file is made as it's first taken, which a set with SQLite alone hasn't done.
Given("another dalbo has held the store's folder, and let it go", async (world: Scenario) => {
  await (await lockHolder(storeFolderSchema.parse(storeOf(world.folder)))).release();
});

When(
  new RegExp(`^the store's ${FILE} is made writable again$`, "u"),
  async (world: Scenario, file: string) => {
    await chmod(join(storeOf(world.folder), file), 0o644);
  },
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
  expect({ wal: existsSync(`${file}-wal`), shm: existsSync(`${file}-shm`) }).toEqual({
    wal: false,
    shm: false,
  });
});
