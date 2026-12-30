import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { ShownWords } from "dalbo-brands";
import { type FactTypeName, factTypeNameSchema, filePathSchema } from "dalbo-facts";
import { tableNameOf } from "dalbo-store-sqlite";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { Given } from "quickpickle";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { logsOf } from "#tests/helpers/jsonStoreHeld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";

/** A fault in each kind of store, made in the store itself (slice-033d, Design 3). What each says of itself is in no report. */

Given(
  /^SQLite refuses each new (?<kind>\w+), saying "(?<words>.+)"$/u,
  (world: Scenario, kind: FactTypeName, words: ShownWords) => {
    const file = sqliteIn(storeOf(world.folder));
    const table = tableNameOf(factTypeNameSchema.parse(kind));
    const db = new DatabaseSync(file);
    db.exec(
      `CREATE TRIGGER no_more BEFORE INSERT ON "${table}" BEGIN SELECT RAISE(ABORT, '${words}'); END`,
    );
    db.close();
  },
);

Given("the JSON store's logs of slices are read-only", async (world: Scenario) => {
  const slices = join(logsOf(world.folder), "slices");
  await world.lockAlone(filePathSchema.parse(slices));
});
