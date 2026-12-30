import { join } from "node:path";
import { filePathSchema, STORE_FILES } from "dalbo-facts";
import { snapshot } from "dalbo-facts/shared-test";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { filesUnder, logsOf } from "#tests/helpers/jsonStoreHeld.ts";
import { folderOf } from "#tests/integration/steps/storeVersions/ownList.ts";
import { storesAlone } from "./storesAlone.ts";

/** What a scenario's stores are now, by their files (slice-062h). */

export const versionsIn = (world: Scenario): ReturnType<typeof storesAlone> => {
  const config = join(folderOf(world), STORE_FILES.config);
  return storesAlone(filePathSchema.parse(config));
};

/** The stores' own files and the config, by what's in them: not what dalbo keeps beside them, as a report of a command that was killed. */
const storesNow = async (world: Scenario) => {
  const logs = await filesUnder(logsOf(world.folder));
  const folder = Object.entries(snapshot(folderOf(world)))
    .filter(([name]) => name === STORE_FILES.config || name.startsWith("dalbo-db"))
    .map(([name, seen]) => [name, seen.split(" ").at(-1)]);
  return { folder, logs };
};

const asMade = new WeakMap<Scenario, Awaited<ReturnType<typeof storesNow>>>();
/** Said at the end of each `Given` that leaves the stores another way: what `no store was changed` compares with. */
export const storesMade = async (world: Scenario): Promise<void> => {
  const now = await storesNow(world);
  asMade.set(world, now);
};
export const unchangedSinceMade = async (world: Scenario): Promise<void> => {
  const made = asMade.get(world);
  expect(made, "a Given left them so").toBeDefined();
  await expect(storesNow(world)).resolves.toStrictEqual(made);
};
