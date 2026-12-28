import { readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Agent, type FilePath, filePathSchema, STORE_FILES } from "dalbo-facts";
import { Given } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";

/** A fault in Evolu's store, made in an author's own file (slice-033d, Design 3). */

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
    world.brokenByHand();
  },
);
