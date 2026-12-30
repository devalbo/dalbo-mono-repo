import { DatabaseSync } from "node:sqlite";
import { Given } from "quickpickle";
import { z } from "zod";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { ALBO1, oldIdOf } from "#tests/helpers/older/oldMessages.ts";
import { reading, wordsOf } from "#tests/integration/steps/reading.ts";
import { fileOf } from "#tests/integration/steps/storeVersions/ownList.ts";
import { NONE, olderJson } from "./olderLogs.ts";
import { EACH_ITS_OWN, everyOlder, olderEvolu, olderSqlite } from "./olderStores.ts";
import { storesMade } from "./storesNow.ts";

/** Every store of a scenario's as an older dalbo left it, each way they come to differ before `facts migrate` (slice-062h). */

const EVERY = "every store is an older dalbo's, with its five old rows";
Given(EVERY, async (world: Scenario) => {
  await everyOlder(world);
  await storesMade(world);
});

const storeSchema = z.enum(["SQLite", "Evolu", "the JSON store"]);
const letterSchema = z.enum(["A", "B", "C", "D", "E"]);

Given(
  new RegExp(`^${EVERY}, but (?<store>.+) lacks (?<one>[A-E]) and (?<other>[A-E])$`, "u"),
  reading(wordsOf([storeSchema, letterSchema, letterSchema]), async (world, store, one, other) => {
    await everyOlder(world);
    const lacks = [one, other];
    if (store === "SQLite") await olderSqlite(world, lacks);
    else if (store === "Evolu") await olderEvolu(world, { ...EACH_ITS_OWN, lacks });
    else await olderJson(world, lacks);
    await storesMade(world);
  }),
);

// SQLite's next tables have no place for an answer, so once it's brought up only what the run kept has this one.
Given(`${EVERY}, but the answer D is in SQLite alone`, async (world: Scenario) => {
  await everyOlder(world);
  await olderEvolu(world, { ...EACH_ITS_OWN, lacks: ["D"] });
  await olderJson(world, ["D"]);
  await storesMade(world);
});

// cl-vk7 never ran dalbo on this computer.
Given(`${EVERY}, but Evolu has cl-albo1's database alone`, async (world: Scenario) => {
  await everyOlder(world);
  await olderEvolu(world, { ...EACH_ITS_OWN, authors: [ALBO1] });
  await storesMade(world);
});

// As a sync leaves it: cl-vk7's rows came by the relay, in the only database there is.
Given(
  `${EVERY}, but Evolu has cl-albo1's database alone, with cl-vk7's rows in it`,
  async (world: Scenario) => {
    await everyOlder(world);
    await olderEvolu(world, { ...EACH_ITS_OWN, authors: [ALBO1], whose: "synced" });
    await storesMade(world);
  },
);

/** Closed as it ends: SQLite moves what it wrote into its file only then, and the file is what's compared. */
const takenByAlbo1 = (world: Scenario): void => {
  using db = new DatabaseSync(fileOf(world));
  db.prepare('UPDATE "slik_written" SET author = ? WHERE id = ?').run(ALBO1, oldIdOf("A"));
};
Given(`${EVERY}, but in SQLite A is cl-albo1's`, async (world: Scenario) => {
  await everyOlder(world);
  takenByAlbo1(world);
  await storesMade(world);
});

Given("SQLite alone is an older dalbo's, with its five old rows", (world: Scenario) =>
  olderSqlite(world, NONE),
);
