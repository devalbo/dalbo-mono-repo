import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { CONFIG_FILE } from "../../src/facts/layout/config.ts";
import { STORE_FILES } from "../../src/facts/storeWhere.ts";
import { MAINTAINER, Scenario, setStore } from "../helpers/featureWorld.ts";
import { storeOf } from "../helpers/realDalbo.ts";
import { VERSION_1 } from "../helpers/storeConfigs.ts";
import { makeVersionOne } from "../helpers/versionOne.ts";

/**
 * The steps slice-003a2c's scenarios add (cl-rv1's verification, "Steps they add"): a store version 1
 * made, set up, and gone wrong in each way the design names. Each `Given` makes the situation as it
 * would come about, the store's own files written only where no command writes them.
 */

/** The scenario's store folder emptied, whatever its set-up made of it. */
const emptied = async (world: Scenario): Promise<void> => {
  await rm(storeOf(world.folder), { recursive: true, force: true });
};

// A folder no dalbo has set up: nothing in it (Design 1, `not-set-up` with nothing found).
Given("the store hasn't been set up", async (world: Scenario) => {
  await emptied(world);
});

// A store version 1 made: the set's stores, with no config (Design 3).
Given("the store is version 1's", async (world: Scenario) => {
  await emptied(world);
  await makeVersionOne(storeOf(world.folder), setStore(), world.relay);
});

// Set up as a person would, `init` told the set's store, so nothing is asked (Design 1).
Given("the store has been set up", async (world: Scenario) => {
  await world.setUp(`pnpm dalbo init --store ${setStore()} --author ${MAINTAINER}`);
});

// The command a scenario is about, `init` told the set's store (`--store sqlite`, and so on).
When("I run init for the set's store", async (world: Scenario) => {
  await world.runAsAsked(`pnpm dalbo init --store ${setStore()} --author ${MAINTAINER}`);
});

// What a refusal names, in whatever words carry them (where the design gives the names, not the line).
Then(/^what it prints names (.+)$/u, (world: Scenario, names: string) => {
  const shown = `${world.ran.stdout}${world.ran.stderr}`;
  for (const name of names.split(/, | and /u)) expect(shown).toContain(name.replaceAll('"', ""));
});

// Tests never run in a terminal: what `init` does when no one can be asked (Design 1).
Given("dalbo isn't run in a terminal", () => {
  // nothing to do: the binary is started with no terminal, as every scenario's is
});

/** The config's text as data, changed by `change`, written back. */
const configChanged = async (
  world: Scenario,
  change: (config: Record<string, unknown>) => void,
): Promise<void> => {
  const file = join(storeOf(world.folder), CONFIG_FILE);
  const config: unknown = JSON.parse(await readFile(file, "utf8"));
  if (typeof config !== "object" || config === null) throw new Error(`${file} isn't an object`);
  const fields: Record<string, unknown> = { ...config };
  change(fields);
  await writeFile(file, `${JSON.stringify(fields, null, 2)}\n`);
};

/** Sets `field` of the config's entry of `type`. */
const entryField = (
  config: Record<string, unknown>,
  type: string,
  field: string,
  value: unknown,
): void => {
  const stores: unknown = config.stores;
  const entries: unknown[] = Array.isArray(stores) ? stores : [];
  const entry = entries.find(
    (each) => typeof each === "object" && each !== null && Reflect.get(each, "type") === type,
  );
  expect(entry, `the config has a ${type} entry`).toBeDefined();
  if (typeof entry === "object" && entry !== null) Reflect.set(entry, field, value);
};

const UNKNOWN = { name: "20991231235959_from_a_newer_dalbo", hash: "f".repeat(64) };

// A migration this dalbo doesn't know, as a newer dalbo would leave it: in SQLite's own list where
// the set has SQLite, and in the config's Evolu version where it has Evolu alone (Design 1).
Given("the store has a migration dalbo doesn't know", async (world: Scenario) => {
  if (setStore() === "evolu") {
    await configChanged(world, (config) => {
      entryField(config, "evolu", "version", UNKNOWN);
    });
    return;
  }
  const db = new DatabaseSync(join(storeOf(world.folder), STORE_FILES.sqlite));
  db.prepare(
    "INSERT INTO __drizzle_migrations (hash, created_at, name, applied_at) VALUES (?, ?, ?, ?)",
  ).run(UNKNOWN.hash, 4_102_444_799_000, UNKNOWN.name, "2099-12-31T23:59:59.000Z");
  db.close();
});

// Set up, and one migration behind: SQLite made before version 1's last migration, and Evolu's
// version in the config the one before it, as a dalbo that far back would leave them (V22). A store
// version 1 made is current in slice-003a2c, which adds no migration: this is its older one.
Given("the store has been set up a migration behind", async (world: Scenario) => {
  await emptied(world);
  await makeVersionOne(storeOf(world.folder), setStore(), world.relay, VERSION_1.length - 1);
  await world.setUp(`pnpm dalbo init --store ${setStore()} --author ${MAINTAINER}`);
  if (setStore() === "sqlite") return;
  await configChanged(world, (config) => {
    entryField(config, "evolu", "version", VERSION_1.at(-2));
  });
});

// Lost, as by a person's `rm` (Design 1, "A lost store isn't made again in silence").
Given("SQLite's file has been lost", async (world: Scenario) => {
  await rm(join(storeOf(world.folder), STORE_FILES.sqlite));
});

// A config edited by hand: its first store's file, or folder, renamed (Design 1, the schema's
// refusals). SQLite's entry names a file and Evolu's a folder, so whichever the set's first is.
Given(/^the config's first store is named "(.+)"$/u, async (world: Scenario, name: string) => {
  await configChanged(world, (config) => {
    const type = setStore() === "evolu" ? "evolu" : "sqlite";
    entryField(config, type, "config", type === "evolu" ? { folder: name } : { file: name });
  });
});
