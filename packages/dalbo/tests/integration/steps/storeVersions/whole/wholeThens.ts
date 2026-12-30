import { type Agent, agentSchema, factIdSchema, type HeldStore, JSONL_FS } from "dalbo-facts";
import { VERSION_4 } from "dalbo-store-sqlite/shared-test";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { OLD_MESSAGES } from "#tests/helpers/older/oldMessages.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { ofSqlite } from "#tests/helpers/sets/storesRead.ts";
import { reading, wordsOf } from "#tests/integration/steps/reading.ts";
import { unchangedSinceMade, versionsIn } from "./storesNow.ts";

/** What every store holds, and says it is, after `facts migrate` (slice-062h). Rows are read from SQLite, and counted in each: that all hold them alike is what every scenario on all three ends with. */

const NEWEST = VERSION_4.at(-1)?.name;

Then("every store's version is this dalbo's", (world: Scenario) => {
  const versions = versionsIn(world);
  expect(versions).not.toHaveLength(0);
  expect(versions.filter(({ version }) => version.name !== NEWEST)).toStrictEqual([]);
});

/** What the five are, brought up: the two messages, a relation for what one replaced and one for the answer, the seen, the label, and a `migrated` label on each of the six. */
const BROUGHT_UP = { slikWritten: 2, slikRelatesTo: 2, slikSeen: 1, rowLabelled: 7 };
const EACH: readonly HeldStore[] = ["sqlite", "evolu", JSONL_FS];

/** The `migrated` labels there are, by what each is about and whose it is. */
const migratedIn = async (world: Scenario) => {
  const labels = await ofSqlite(storeOf(world.folder), (store) => store.list("rowLabelled"));
  return (labels ?? []).filter(({ label }) => label === "migrated");
};

Then("the old rows are brought up, each once", async (world: Scenario) => {
  const counts = await world.storeCounts();
  const meant = EACH.filter((store) => world.holds(store)).flatMap((store) =>
    Object.entries(BROUGHT_UP).map(([kind, many]) => [`${store} ${kind}`, many]),
  );
  expect(counts).toMatchObject(Object.fromEntries(meant));

  const migrated = await migratedIn(world);
  const about = migrated.map(({ aboutId }) => aboutId);
  expect(about).toHaveLength(new Set(about).size);
});

/** Every id that SQLite's messages have or refer to. A `migrated` label's reason isn't one: it says the old id for good, as what the row was. */
const idsIn = (world: Scenario) =>
  ofSqlite(storeOf(world.folder), async (store) => {
    const written = await store.list("slikWritten");
    const related = await store.list("slikRelatesTo");
    const seen = await store.list("slikSeen");
    const labelled = await store.list("rowLabelled");
    return [
      ...written.map(({ id }) => id),
      ...related.flatMap(({ id, slikId, toSlikId }) => [id, slikId, toSlikId]),
      ...seen.flatMap(({ id, slikId }) => [id, slikId]),
      ...labelled.flatMap(({ id, aboutId }) => [id, aboutId]),
    ];
  });
Then("no row has an old id, or refers to one", async (world: Scenario) => {
  const ids = await idsIn(world);
  const held = new Set((ids ?? []).map((id) => factIdSchema.parse(id)));
  expect(held.size).toBeGreaterThan(0);
  expect(OLD_MESSAGES.filter(({ id }) => held.has(id))).toStrictEqual([]);
});

const labelledBy = async (world: Scenario): Promise<ReadonlySet<Agent | null>> => {
  const migrated = await migratedIn(world);
  return new Set(migrated.map(({ author }) => author));
};
Then(
  /^every migrated label is (?<who>cl-\S+)'s$/u,
  reading(wordsOf([agentSchema]), async (world, who) => {
    await expect(labelledBy(world)).resolves.toStrictEqual(new Set([who]));
  }),
);
Then("every migrated label is one author's", async (world: Scenario) => {
  const authors = await labelledBy(world);
  expect(authors.size).toBe(1);
});

Then("no store was changed", unchangedSinceMade);

Given("a slice has been added to the store that's brought up, alone", async (world: Scenario) => {
  const versions = versionsIn(world);
  const up = versions.filter(({ version }) => version.name === NEWEST).map(({ type }) => type);
  expect(up, "one of them is brought up").not.toHaveLength(0);
  const [store] = up;
  await world.setUp(`DALBO_STORE=${store} pnpm dalbo slice add --name second --author devalbo`);
});
