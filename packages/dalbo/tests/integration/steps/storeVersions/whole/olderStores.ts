import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { type Agent, JSONL_FS, STORE_FILES } from "dalbo-facts";
import { startedIn } from "dalbo-facts/shared-test";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { ALBO1, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { sixthHolding } from "#tests/helpers/older/oldStore.ts";
import { folderOf, takenAway } from "#tests/integration/steps/storeVersions/ownList.ts";
import {
  entryWith,
  storesChanged,
} from "#tests/integration/steps/storeVersions/storeVersionSteps.ts";
import { NONE, OLDER, type OldLetter, olderJson, without } from "./olderLogs.ts";

/** Each store of a scenario's as an older dalbo left it, by itself: its rows, and its version in the config (slice-062h). */

export const olderSqlite = async (world: Scenario, lacks: readonly OldLetter[]): Promise<void> => {
  await takenAway(world);
  sixthHolding(folderOf(world), without(lacks));
  await storesChanged(world, entryWith("sqlite", { version: OLDER }));
};

/** Whose databases there are, and whether each has its own rows, or everyone's as a sync leaves it: `evoluAuthor.ts`' words. */
interface EvoluHolds {
  readonly authors: readonly Agent[];
  readonly whose: "old" | "synced";
  readonly lacks: readonly OldLetter[];
}
export const EACH_ITS_OWN: EvoluHolds = { authors: [ALBO1, VK7], whose: "old", lacks: NONE };

const OLDER_HELPERS = join(import.meta.dirname, "..", "..", "..", "..", "helpers", "older");

export const olderEvolu = async (
  world: Scenario,
  { authors, whose, lacks }: EvoluHolds,
): Promise<void> => {
  const folder = join(folderOf(world), STORE_FILES.evolu);
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  // One at a time: they make the folder's own secret between them.
  for (const author of authors) {
    const args = [folder, author, whose, lacks.join("")];
    const made = await startedIn(OLDER_HELPERS, "evoluAuthor.ts", args);
    await made.release();
  }
  await storesChanged(world, entryWith("evolu", { version: OLDER }));
};

/** The older stores, each made only where the scenario has it. */
export const everyOlder = async (world: Scenario): Promise<void> => {
  await olderSqlite(world, NONE);
  await olderEvolu(world, EACH_ITS_OWN);
  if (world.holds(JSONL_FS)) await olderJson(world, NONE);
};
