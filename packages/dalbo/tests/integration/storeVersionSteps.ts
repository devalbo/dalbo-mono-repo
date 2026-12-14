import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Before, Given, Then, When } from "quickpickle";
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

// A scenario about one store alone, with no other to fill it from: the SQLite and Evolu sets, never
// the pair's (as @parity is the pair's alone, storeSteps.ts).
Before((world: Scenario) => {
  if (world.tagsMatch(["@one-store"]) !== null && setStore() === "parity") {
    world.context.skip();
  }
  return Promise.resolve();
});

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

// Lost, as by a person's `rm`: the set's first store, SQLite's file or Evolu's folder.
Given("the set's store has been lost", async (world: Scenario) => {
  const lost = setStore() === "evolu" ? STORE_FILES.evolu : STORE_FILES.sqlite;
  await rm(join(storeOf(world.folder), lost), { recursive: true, force: true });
});

// Lost from the pair, with its secrets: Evolu's folder, as by a person's `rm -r`.
Given("Evolu's folder has been lost", async (world: Scenario) => {
  await rm(join(storeOf(world.folder), STORE_FILES.evolu), { recursive: true, force: true });
});

// A file in SQLite's place that isn't a database, as an editor or a bad copy leaves one.
Given("SQLite's file isn't a database", async (world: Scenario) => {
  const file = join(storeOf(world.folder), STORE_FILES.sqlite);
  await rm(`${file}-wal`, { force: true });
  await rm(`${file}-shm`, { force: true });
  await writeFile(file, "not a database, written over\n");
});

// Three backups, each a finished run's: SQLite at version 1's first migration, then its second and
// its third, brought up each time (Design 2). Each holds an older version than the scenario's own
// store, or dalbo would rightly take it for a stopped run's. With no facts: the early tables differ.
Given("SQLite has been backed up 3 times", async (world: Scenario) => {
  for (const migrations of [1, 2, 3]) {
    await emptied(world);
    await makeVersionOne(storeOf(world.folder), setStore(), world.relay, migrations, []);
    await world.setUp(`pnpm dalbo init --store ${setStore()} --author ${MAINTAINER}`);
    await world.setUp(`DALBO_STORE=sqlite pnpm dalbo facts migrate --author ${MAINTAINER}`);
  }
  await emptied(world);
});

// The backups beside the store's folder, `backups/` (Design 2; cl-rp1's K): those whole, by count.
Then(/^there are (\d+) backups of sqlite$/u, async (world: Scenario, count: string) => {
  const backups = join(storeOf(world.folder), "..", "backups");
  const whole = (await readdir(backups)).filter(
    (name) => name.includes("-sqlite-") && !name.endsWith("-partial"),
  );
  expect(whole).toHaveLength(Number(count));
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

// What a view leaves out, by name (slice-013a, cl-rv1's verification: `dalbo usage`'s filters).
Then(/^what it prints doesn't name (.+)$/u, (world: Scenario, names: string) => {
  const shown = `${world.ran.stdout}${world.ran.stderr}`;
  for (const name of names.split(/, | and /u)) {
    expect(shown).not.toContain(name.replaceAll('"', ""));
  }
});

// How far a block got, asked after it ran (slice-013a, Design 5's --block; cl-rv1's R6).
Then(
  /^dalbo usage --block (\S+) names (.+)$/u,
  async (world: Scenario, id: string, names: string) => {
    const { stdout } = await world.run(`pnpm dalbo usage --block ${id} --author ${MAINTAINER}`);
    for (const name of names.split(/, | and /u)) expect(stdout).toContain(name);
  },
);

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
