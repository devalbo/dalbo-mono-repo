import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { type ShownWords, shownWords } from "dalbo-brands";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import { mustBe } from "#tests/helpers/older/mustBe.ts";
import { filesOf } from "#src/facts/export/zip.ts";
import { JSONL_FS, STORE_FILES } from "dalbo-facts";
import { rowsOf, rowsOfCsv } from "#tests/helpers/commandsRun.ts";
import { MAINTAINER, Scenario } from "#tests/helpers/featureWorld.ts";
import { setStore, setStoreId } from "#tests/helpers/sets/setStore.ts";
import { logsOf, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { freshFolder, storeOf } from "#tests/helpers/realDalbo.ts";
import { makeVersionOne } from "#tests/helpers/older/versionOne.ts";

/**
 * The steps slice-003a2c's scenarios add (cl-rv1's verification, "Steps they add"): a store version 1
 * made, set up, and gone wrong in each way the design names. Each `Given` makes the situation as it
 * would come about, the store's own files written only where no command writes them.
 */

/** A command as its rows are looked for. */
type Row = Parameters<typeof rowsOf>[1];

/** The scenario's store folder emptied, whatever its set-up made of it, and the JSON store's root. */
const emptied = async (world: Scenario): Promise<void> => {
  await rm(storeOf(world.folder), { recursive: true, force: true });
  await rm(rootOf(world.folder), { recursive: true, force: true });
};

// A folder no dalbo has set up: nothing in it (Design 1, `not-set-up` with nothing found).
Given("the store hasn't been set up", async (world: Scenario) => {
  await emptied(world);
});

// A store version 1 made: the set's stores, with no config (Design 3).
Given("the store is version 1's", async (world: Scenario) => {
  await emptied(world);
  const store = setStoreId();
  // Version 1 was SQLite and Evolu, made before the JSON store was (slice-003a3): none to make, so its scenario says where it's done.
  if (store === JSONL_FS)
    throw new Error("version 1 had no JSON store: tag the scenario @store-setup:not-json-alone");
  world.aboutThePair();
  await makeVersionOne(storeOf(world.folder), store, world.relay);
});

// Lost, as by a person's `rm`: the set's first store, SQLite's file or Evolu's folder, or the JSON
// store's logs, its `store/` at the root (slice-003a3).
Given("the set's store has been lost", async (world: Scenario) => {
  if (setStore() === JSONL_FS) {
    await rm(logsOf(world.folder), { recursive: true, force: true });
    return;
  }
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

// Set up as a person would, `init` told the set's store, so nothing is asked (Design 1).
Given("the store has been set up", async (world: Scenario) => {
  await world.setUp(`pnpm dalbo init ${world.initStore()} --author ${MAINTAINER}`);
});

// The command a scenario is about, `init` told the set's store (`--store sqlite`, and so on).
When("I run init for the set's store", async (world: Scenario) => {
  await world.runAsAsked(`pnpm dalbo init ${world.initStore()} --author ${MAINTAINER}`);
});

// The set's store rebuilt (slice-003a2a): the first run, then the second for each store it names,
// with the hash it printed, as a person reads it at the end of the review.
When("the store is rebuilt by facts migrate's two runs", async (world: Scenario) => {
  const review = await world.setUp(`pnpm dalbo facts migrate --author ${MAINTAINER}`);
  const [, hash] = /--reviewed ([0-9a-f]+)/u.exec(review.stdout) ?? [];
  if (hash === undefined) throw new Error(`no --reviewed <hash> printed: ${review.stdout}`);
  const stores = setStore() === "all-together" ? ["sqlite", "evolu"] : [setStore()];
  for (const store of stores) {
    await world.setUp(
      `DALBO_STORE=${store} pnpm dalbo facts migrate --reviewed ${hash} --author ${MAINTAINER}`,
    );
  }
});

// What a refusal names, in whatever words carry them (where the design gives the names, not the line).
Then(/^what it prints names (.+)$/u, (world: Scenario, names: ShownWords) => {
  const shown = `${world.ran.stdout}${world.ran.stderr}`;
  for (const name of names.split(/, | and /u)) expect(shown).toContain(name.replaceAll('"', ""));
});

// What a view leaves out, by name (slice-013a, cl-rv1's verification: `dalbo usage`'s filters).
Then(/^what it prints doesn't name (.+)$/u, (world: Scenario, names: ShownWords) => {
  const shown = `${world.ran.stdout}${world.ran.stderr}`;
  for (const name of names.split(/, | and /u)) {
    expect(shown).not.toContain(name.replaceAll('"', ""));
  }
});

// How far a block got, asked after it ran (slice-013a, Design 5's --block; cl-rv1's R6).
Then(
  /^dalbo usage --block (\S+) names (.+)$/u,
  async (world: Scenario, id: ShownWords, names: ShownWords) => {
    const { stdout } = await world.run(`pnpm dalbo usage --block ${id} --author ${MAINTAINER}`);
    for (const name of names.split(/, | and /u)) expect(stdout).toContain(name);
  },
);

/**
 * What's kept of `command`, each of its rows as one line, read back through `facts export` once the
 * maintainer's next write has written its reads in (slice-012a, cl-rv1's V5).
 */
const keptOf = async (world: Scenario, command: Row): Promise<ShownWords> => {
  await world.run(`pnpm dalbo slice add --name kept-in --author ${MAINTAINER}`);
  const zip = join(await freshFolder(), "kept.zip");
  const exported = await world.run(`pnpm dalbo facts export ${zip} --author ${MAINTAINER}`);
  expect(exported.code, exported.stderr).toBe(0);
  const read = filesOf(new Uint8Array(await readFile(zip)));
  if (read.is === "refused") throw new Error(read.why);
  const csv = read.files.find(({ name }) => name === "commandRan.csv");
  const rows = rowsOfCsv(new TextDecoder().decode(csv?.bytes));
  return shownWords(
    rowsOf(rows, command)
      .map((row) => JSON.stringify(row))
      .join("\n"),
  );
};

// What a command's row keeps, by name: a secret's kind in its place, never the secret (slice-012a, V5).
Then(
  /^the row kept of (.+?) names (.+)$/u,
  async (world: Scenario, command: Row, names: ShownWords) => {
    const kept = await keptOf(world, command);
    for (const name of names.split(/, | and /u)) expect(kept).toContain(name.replaceAll('"', ""));
  },
);

Then(
  /^the row kept of (.+?) doesn't name (.+)$/u,
  async (world: Scenario, command: Row, names: ShownWords) => {
    const kept = await keptOf(world, command);
    for (const name of names.split(/, | and /u)) {
      expect(kept).not.toContain(name.replaceAll('"', ""));
    }
  },
);

// What a block's view leaves out, by name: a secret in one of its lines (slice-012a, V6).
Then(
  /^dalbo usage --block (\S+) doesn't name (.+)$/u,
  async (world: Scenario, id: ShownWords, names: ShownWords) => {
    const { stdout } = await world.run(`pnpm dalbo usage --block ${id} --author ${MAINTAINER}`);
    for (const name of names.split(/, | and /u)) expect(stdout).not.toContain(name);
  },
);

// Tests never run in a terminal: what `init` does when no one can be asked (Design 1).
Given("dalbo isn't run in a terminal", () => {
  // nothing to do: the binary is started with no terminal, as every scenario's is
});

/** The config as far as these steps read it: whatever else it has is kept as it is. */
const configSchema = z.looseObject({ stores: z.array(z.looseObject({ type: z.string() })) });
type Entry = z.infer<typeof configSchema>["stores"][number];

/** The config's stores changed by `change`, and written back. */
export const storesChanged = async (
  world: Scenario,
  change: (stores: readonly Entry[]) => readonly Entry[],
): Promise<void> => {
  const file = join(storeOf(world.folder), STORE_FILES.config);
  const config = configSchema.parse(JSON.parse(await readFile(file, "utf8")));
  const changed = { ...config, stores: change(config.stores) };
  await writeFile(file, `${JSON.stringify(changed, null, 2)}\n`);
};

/** The entry of `type` with these fields in place of its own. */
export const entryWith =
  (type: Entry["type"], fields: Partial<Entry>) =>
  (stores: readonly Entry[]): readonly Entry[] => {
    expect(
      stores.map((each) => each.type),
      `the config has a ${type} entry`,
    ).toContain(type);
    return stores.map((each) => (each.type === type ? { ...each, ...fields } : each));
  };

const UNKNOWN = { name: "20991231235959_from_a_newer_dalbo", hash: "f".repeat(64) };

// A migration this dalbo doesn't know, as a newer dalbo would leave it: in the config's version of the set's first store, which is
// asked before any file is (slice-062, Design 1), and in SQLite's own list where the set has SQLite.
Given("the store has a migration dalbo doesn't know", async (world: Scenario) => {
  const type = setStore() === "evolu" ? "evolu" : "sqlite";
  await storesChanged(world, entryWith(type, { version: UNKNOWN }));
  if (type === "evolu") return;
  const db = new DatabaseSync(join(storeOf(world.folder), STORE_FILES.sqlite));
  db.prepare(
    "INSERT INTO __drizzle_migrations (hash, created_at, name, applied_at) VALUES (?, ?, ?, ?)",
  ).run(UNKNOWN.hash, 4_102_444_799_000, UNKNOWN.name, "2099-12-31T23:59:59.000Z");
  db.close();
});

// Lost, as by a person's `rm` (Design 1, "A lost store isn't made again in silence").
Given("SQLite's file has been lost", async (world: Scenario) => {
  await rm(join(storeOf(world.folder), STORE_FILES.sqlite));
});

// A config edited by hand: its first store's file, or folder, renamed (Design 1, the schema's
// refusals). SQLite's entry names a file, Evolu's a folder, and the JSON store's an absolute root
// (slice-003a3), so whichever the set's first is.
Given(/^the config's first store is named "(.+)"$/u, async (world: Scenario, name: ShownWords) => {
  const set = setStore();
  const type = set === "all-together" ? "sqlite" : set;
  const named = { sqlite: { file: name }, evolu: { folder: name }, [JSONL_FS]: { root: name } };
  await storesChanged(world, entryWith(type, { config: named[type] }));
});

// slice-022b, B3: a type written by hand, as the JSON store's old one, `json`.
Given(/^the config's first store's type is "(.+)"$/u, async (world: Scenario, type: ShownWords) => {
  await storesChanged(world, ([first, ...rest]) => [
    { ...mustBe(first, shownWords("store in the config")), type },
    ...rest,
  ]);
});
