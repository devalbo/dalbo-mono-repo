import { chmodSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { STORE_FILES, type StoreFolder, storeFolderSchema } from "dalbo-facts";
import { Given } from "quickpickle";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { lockHolder } from "#tests/helpers/locks/lockHolder.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { oneOf, reading, wordsOf } from "#tests/integration/steps/reading.ts";
import { logAt } from "#tests/integration/steps/records/checks/made/checksKept.ts";
import { repoOf } from "#tests/integration/steps/records/checks/made/checksWorld.ts";
import { heldBy } from "#tests/integration/steps/storeHeld/holders.ts";

/** The store's folder, each way a run's record can't be kept there (slice-003a4). */

const storeThere = (world: Scenario): StoreFolder =>
  storeFolderSchema.parse(storeOf(repoOf(world).main));

/** The store, each way it can be of no use: no check may need it. */
const storeSchema = oneOf([
  "isn't set up",
  "has a SQLite file that isn't a database",
  "is a newer dalbo's",
  "is an older dalbo's",
]);
const STORES = {
  "isn't set up": (at: StoreFolder): void => {
    rmSync(at, { recursive: true });
  },
  "has a SQLite file that isn't a database": (at: StoreFolder): void => {
    writeFileSync(join(at, STORE_FILES.sqlite), "not a database\n");
  },
  "is a newer dalbo's": (at: StoreFolder): void => {
    writeFileSync(join(at, STORE_FILES.config), JSON.stringify({ version: 999 }));
  },
  "is an older dalbo's": (at: StoreFolder): void => {
    writeFileSync(join(at, STORE_FILES.config), JSON.stringify({ version: 1 }));
  },
};
Given(
  /^the store there (?<how>.+)$/u,
  reading(wordsOf([storeSchema]), (world, how) => {
    STORES[how](storeThere(world));
  }),
);

Given("another dalbo has the lock of the store there", async (world: Scenario) => {
  const lock = await lockHolder(storeThere(world));
  heldBy(world, { pid: 0, letGo: lock.release });
});

/** There already, with nothing in it, and nothing can be added to it. */
const logSchema = oneOf(["runs", "results"]).transform((which) =>
  which === "runs" ? "check-runs" : "check-results",
);
Given(
  /^the log of (?<which>runs|results) can't be written$/u,
  reading(wordsOf([logSchema]), (world, log) => {
    const at = logAt(repoOf(world), log);
    writeFileSync(at, "");
    chmodSync(at, 0o444);
  }),
);
