import { chmodSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type FilePath, STORE_FILES } from "dalbo-facts";
import { Given } from "quickpickle";
import { z } from "zod";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { reading, wordsOf } from "#tests/integration/steps/reading.ts";
import { logAt } from "#tests/integration/steps/records/checks/made/checksKept.ts";
import { repoOf } from "#tests/integration/steps/records/checks/made/checksWorld.ts";

/** The store's folder, each way a run's record can't be kept there (slice-003a4). */

/** The store, each way it can be of no use: no check may need it. */
const storeSchema = z.enum([
  "isn't set up",
  "has a SQLite file that isn't a database",
  "is a newer dalbo's",
]);
const STORES = {
  "isn't set up": (at: FilePath): void => {
    rmSync(at, { recursive: true });
  },
  "has a SQLite file that isn't a database": (at: FilePath): void => {
    writeFileSync(join(at, STORE_FILES.sqlite), "not a database\n");
  },
  "is a newer dalbo's": (at: FilePath): void => {
    writeFileSync(join(at, "dalbo-store.json"), JSON.stringify({ version: 999 }));
  },
};
Given(
  /^the store there (?<how>.+)$/u,
  reading(wordsOf([storeSchema]), (world, how) => {
    STORES[how](storeOf(repoOf(world).main));
  }),
);

/** There already, with nothing in it, and nothing can be added to it. */
const logSchema = z
  .enum(["runs", "results"])
  .transform((which) => (which === "runs" ? "check-runs" : "check-results"));
Given(
  /^the log of (?<which>runs|results) can't be written$/u,
  reading(wordsOf([logSchema]), (world, log) => {
    const at = logAt(repoOf(world), log);
    writeFileSync(at, "");
    chmodSync(at, 0o444);
  }),
);
