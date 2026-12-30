import { rm } from "node:fs/promises";
import { join } from "node:path";
import { STORE_FILES } from "dalbo-facts";
import { Given, When } from "quickpickle";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { logsOf } from "#tests/helpers/jsonStoreHeld.ts";
import { OLD_MESSAGES } from "#tests/helpers/older/oldMessages.ts";
import { folderOf, takenAway } from "#tests/integration/steps/storeVersions/ownList.ts";
import { broughtUp, inLogs, isLetter, NONE, without } from "./olderLogs.ts";
import { EACH_ITS_OWN, olderEvolu, olderSqlite } from "./olderStores.ts";

/** A scenario's older stores with one of them gone, and with one that was brought up already (slice-062h). */

// Its messages were brought up by an older dalbo, and then a label came from a store that wasn't, by the message's old id.
Given(
  "every store is an older dalbo's, with its five old rows, but the JSON store is current",
  async (world: Scenario) => {
    await olderSqlite(world, NONE);
    await olderEvolu(world, EACH_ITS_OWN);
    await rm(join(logsOf(world.folder), "days"), { recursive: true, force: true });
    const label = OLD_MESSAGES.filter((row) => isLetter(row, ["E"]));
    const brought = await broughtUp(without(["E"]));
    await inLogs(world, [...brought, ...label]);
  },
);

Given("SQLite has gone", takenAway);
Given("Evolu has gone", async (world: Scenario) => {
  await rm(join(folderOf(world), STORE_FILES.evolu), { recursive: true });
});
Given("the JSON store has gone", async (world: Scenario) => {
  await rm(logsOf(world.folder), { recursive: true });
});

// What the refusal says to do: the file it found to be wrong, moved out of the folder.
When("SQLite's file is moved away", takenAway);
