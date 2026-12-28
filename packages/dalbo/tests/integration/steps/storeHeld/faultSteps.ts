import { readdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { ShownWords } from "dalbo-brands";
import {
  type Agent,
  type FactTypeName,
  factTypeNameSchema,
  type FilePath,
  filePathSchema,
  type SliceId,
  STORE_FILES,
} from "dalbo-facts";
import { tableNameOf } from "dalbo-store-sqlite";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { Given } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { logsOf } from "#tests/helpers/jsonStoreHeld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";

/** A fault in each kind of store, made in the store itself (slice-033d, Design 3). What each says of itself is in no report. */

Given(
  /^SQLite refuses each new (?<kind>\w+), saying "(?<words>.+)"$/u,
  (world: Scenario, kind: FactTypeName, words: ShownWords) => {
    const db = new DatabaseSync(sqliteIn(storeOf(world.folder)));
    db.exec(
      `CREATE TRIGGER no_more BEFORE INSERT ON "${tableNameOf(factTypeNameSchema.parse(kind))}" BEGIN SELECT RAISE(ABORT, '${words}'); END`,
    );
    db.close();
  },
);

Given("the JSON store's logs of slices are read-only", async (world: Scenario) => {
  await world.lockAlone(filePathSchema.parse(join(logsOf(world.folder), "slices")));
});

Given(
  /^(?<slice>slice-\d+)'s logs in the JSON store have been moved away$/u,
  async (world: Scenario, slice: SliceId) => {
    await rename(join(logsOf(world.folder), "slices", slice), join(world.folder, "moved-away"));
  },
);

/** An author's own file in Evolu's store. */
const evoluFileOf = async (world: Scenario, who: Agent): Promise<FilePath> => {
  const folder = join(storeOf(world.folder), STORE_FILES.evolu);
  const all = await readdir(folder);
  const [file, ...more] = all.filter((name) => name.includes(`-${who}-`) && name.endsWith(".db"));
  expect(more).toStrictEqual([]);
  return filePathSchema.parse(join(folder, file ?? "none"));
};

Given(
  /^(?<who>\S+)'s file in Evolu's store is read-only$/u,
  async (world: Scenario, who: Agent) => {
    const file = await evoluFileOf(world, who);
    await world.lockAlone(file);
  },
);

Given(
  /^(?<who>\S+)'s file in Evolu's store isn't a database$/u,
  async (world: Scenario, who: Agent) => {
    const path = await evoluFileOf(world, who);
    await rm(`${path}-wal`, { force: true });
    await rm(`${path}-shm`, { force: true });
    await writeFile(path, "not a database, written over\n");
  },
);
