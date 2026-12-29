import { rm } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { type StoreFolder, storeFolderSchema } from "dalbo-facts";
import { sqliteIn, VERSION_4 } from "dalbo-store-sqlite/shared-test";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { OLD_MESSAGES } from "#tests/helpers/older/oldMessages.ts";
import { sixthHolding } from "#tests/helpers/older/oldStore.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { keptIn } from "#tests/helpers/sqlite/kept.ts";
import { entryWith, storesChanged } from "./storeVersionSteps.ts";

/** A scenario's SQLite file put in the place of its store's, as each comes about (slice-062, Designs 4 to 6). */

export const folderOf = (world: Scenario): StoreFolder =>
  storeFolderSchema.parse(storeOf(world.folder));
export const fileOf = (world: Scenario): ReturnType<typeof sqliteIn> => sqliteIn(folderOf(world));

/** SQLite's file taken away, with its log, for another to be put in its place. */
export const takenAway = async (world: Scenario): Promise<void> => {
  const file = fileOf(world);
  await rm(file, { force: true });
  await rm(`${file}-wal`, { force: true });
  await rm(`${file}-shm`, { force: true });
};

/** A SQLite file with nothing of dalbo's in it, as another program's is. */
export const somebodyElses = (world: Scenario): void => {
  using db = new DatabaseSync(fileOf(world));
  db.exec("CREATE TABLE theirs (x); INSERT INTO theirs VALUES (1);");
};

/** An older dalbo's file, its messages in it: a replacement and an answer among them, which a later migration drops the tables of. */
export const oldFile = async (world: Scenario): Promise<void> => {
  world.brokenByHand();
  await takenAway(world);
  sixthHolding(folderOf(world), OLD_MESSAGES);
};

/** An older dalbo's file with no row in it: the others have every one, so they're all one again once it's filled. */
export const oldAndEmpty = async (world: Scenario): Promise<void> => {
  await takenAway(world);
  sixthHolding(folderOf(world), []);
};

/** An older dalbo's file with its messages, and the config saying the version it has. */
export const oldStore = async (world: Scenario): Promise<void> => {
  await oldFile(world);
  await storesChanged(world, entryWith("sqlite", { version: VERSION_4.at(5) }));
};

/** This dalbo's migrations run on the file, and no more. */
export const migrationsRun = async (world: Scenario): Promise<void> => {
  await keptIn(folderOf(world)).broughtUp();
};
