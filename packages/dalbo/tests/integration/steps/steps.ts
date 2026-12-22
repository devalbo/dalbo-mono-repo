import { NODE_TIMING } from "../../helpers/locks/timed.ts";
import { factId } from "../../../src/facts/factId.ts";
import { chmod, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
  After,
  type DataTable,
  type DocString,
  Given,
  setWorldConstructor,
  Then,
  When,
} from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "../../../src/facts/evoluStore.ts";
import { agentSchema, sliceStateSchema } from "../../../src/facts/sliceSchema.ts";
import { DALBO_SQLITE, openSqliteStore } from "../../../src/facts/sqliteStore.ts";
import { STORE_FILES } from "../../../src/facts/storeWhere.ts";
import { expanded } from "../../helpers/featureTexts.ts";
import { sliceAddedFact } from "../../helpers/sliceFacts.ts";
import { asShown } from "../../helpers/featureWords.ts";
import { existsSync } from "node:fs";
import {
  MAINTAINER,
  NOTHING_WRITTEN,
  PLANS,
  Scenario,
  storeWords,
} from "../../helpers/featureWorld.ts";
import { storeOf } from "../../helpers/realDalbo.ts";
import { logsOf } from "../../helpers/jsonStoreHeld.ts";
import { readOnly } from "../../helpers/storeFaults.ts";
import { withoutCommandsRan } from "../../helpers/scenarioOutput.ts";
import { sqliteIn } from "../../helpers/storeFiles.ts";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";
import { nodeProcesses } from "../../../src/adapters/node.ts";
import { nodeClock } from "../../../src/adapters/node/lock.ts";

/**
 * The features' steps (docs/dalbo/features/), all of them: each is named in slice-002a3's plan, as
 * slice-002a3a's amends it, and one is added only by a plan that names it. A `Given` says the
 * situation and knows the commands that make it (the Gherkin style guide's rule 2). They run the
 * real binary, each scenario in a workspace and store of its own, and never git: the `@e2e`
 * scenarios' steps are slice-002e's to define.
 */

setWorldConstructor(Scenario);
After(async (world: Scenario) => {
  try {
    world.expectSetStores();
  } finally {
    await world.remove();
  }
});

/** The whole of an output, matched line for line (asShown); its last line's end is left off. */
const expectShown = async (shown: string, said: string): Promise<void> => {
  const whole = shown.replace(/\n$/u, "");
  expect(whole).toBe(asShown(await expanded(said, storeWords()), whole));
};

/** A slice add's command, its name quoted. */
// A purpose subslice (its id ends in one) is added with `--purpose`, as only it can be.
const addOf = (slice: string, name: string, parent: string): string => {
  const purpose = /\.(implementation|verification|reconciliation)$/u.exec(slice)?.[1];
  const added = `--name "${name}"${parent === "" ? "" : ` --parent ${parent}`}`;
  const asked = purpose === undefined ? added : `--purpose ${purpose} ${added}`;
  return `pnpm dalbo slice add ${asked} --author ${MAINTAINER}`;
};

// The situation.

Given("I am outside the repo", async (world: Scenario) => {
  await world.leaveTheRepo();
});

Given("the repo's .nvmrc asks for Node {int}", async (world: Scenario, major: number) => {
  await writeFile(world.path(".nvmrc"), `${String(major)}\n`);
});

Given("the store's Evolu folder is read-only", async (world: Scenario) => {
  await world.lock(world.path(join("store", STORE_FILES.evolu)));
});

// The database file alone: SQLite then makes its -shm file read-only too, and the folder goes after.
Given("the store's SQLite file is read-only", async (world: Scenario) => {
  await chmod(world.path(join("store", STORE_FILES.sqlite)), 0o444);
});

Given("the plans folder is read-only", async (world: Scenario) => {
  await world.lock(world.path(PLANS));
});

const addedRowSchema = z.object({
  slice: z.string().min(1),
  name: z.string().min(1),
  parent: z.string().default(""),
});

// Each added in order; the id dalbo gives is checked against the table's.
Given("these slices have been added:", async (world: Scenario, table: DataTable) => {
  for (const row of table.hashes()) {
    const { slice, name, parent } = addedRowSchema.parse(row);
    const { stdout } = await world.setUp(addOf(slice, name, parent));
    expect(stdout, `the table says ${name} is ${slice}`).toMatch(
      new RegExp(`^dalbo: ${slice} added `, "u"),
    );
  }
});

Given(/^(slice-\w+) has every child id taken$/u, async (world: Scenario, parent: string) => {
  for (const letter of "abcdefghijklmnopqrstuvwxyz") {
    await world.setUp(addOf(parent, `part ${letter}`, parent));
  }
});

Given(/^(slice-\w+) is ([\w-]+)$/u, async (world: Scenario, slice: string, state: string) => {
  await world.setUp(
    `pnpm dalbo slice set ${slice} --state ${sliceStateSchema.parse(state)} --author ${MAINTAINER}`,
  );
});

Given(
  /^(slice-\w+) is assigned to ([\w-]+)$/u,
  async (world: Scenario, slice: string, agent: string) => {
    await world.setUp(`pnpm dalbo slice assign ${slice} ${agent} --author ${MAINTAINER}`);
  },
);

// One store alone, as a write half taken leaves it (slice-002a2): through `DALBO_STORE`.
Given(
  /^(slice-\w+) "(.+)" has been added to (SQLite|Evolu) alone$/u,
  async (world: Scenario, slice: string, name: string, where: string) => {
    const { stdout } = await world.setUp(
      `DALBO_STORE=${where.toLowerCase()} pnpm dalbo slice add --name "${name}" --author ${MAINTAINER}`,
    );
    expect(stdout).toMatch(new RegExp(`^dalbo: ${slice} added `, "u"));
  },
);

Given(
  /^(slice-\w+) has been taken by ([\w-]+), with the note "(.+)", in SQLite alone$/u,
  async (world: Scenario, slice: string, agent: string, note: string) => {
    await world.setUp(
      `DALBO_STORE=sqlite pnpm dalbo slice set ${slice} --owner ${agent} --note "${note}" --author ${agent}`,
    );
  },
);

Given(
  /^(slice-\w+) is ([\w-]+), set by ([\w-]+)$/u,
  async (world: Scenario, slice: string, state: string, agent: string) => {
    await world.setUp(
      `pnpm dalbo slice set ${slice} --state ${sliceStateSchema.parse(state)} --author ${agent}`,
    );
  },
);

// A fact no command writes: one with no author, as only a store written by hand holds.
Given("SQLite holds a slice with no author", async (world: Scenario) => {
  const folder = storeOf(world.folder);
  await mkdir(folder, { recursive: true });
  const store = openSqliteStore(DALBO_SQLITE, sqliteIn(folder), null, TEN_SECONDS, NODE_TIMING);
  await store.write([sliceAddedFact({ sliceId: "slice-009" })]);
  await store[Symbol.asyncDispose]();
});

// A refusal as ALL-09b or ALL-09a makes it, then the store as it was: their advice followed (rule
// 11). SQLite's file alone (ALL-09c), or Evolu's folder, whose database is encrypted (slice-003a1).
Given(
  /^a slice add of "(.+)" has been refused, (SQLite's file|the store's Evolu folder) read-only, then made writable again$/u,
  async (world: Scenario, name: string, what: string) => {
    const sqlite = world.path(join("store", STORE_FILES.sqlite));
    const evolu = evoluFolderSchema.parse(world.path(join("store", STORE_FILES.evolu)));
    await chmod(sqlite, what === "SQLite's file" ? 0o444 : 0o644);
    const writable = what === "SQLite's file" ? () => chmod(sqlite, 0o644) : await readOnly(evolu);
    const refused = await world.run(`pnpm dalbo slice add --name "${name}" --author ${MAINTAINER}`);
    expect(refused.code).toBe(2);
    await writable();
  },
);

// One fact under two authors, as no command writes it (cl-rp1's 8): since slice-003a2a the author
// is in the id, so the same words by two authors are two rows; one id under two is kept rows only,
// each store keeping the first author's id directly.
Given(
  /^slice-001 has been written as ([\w-]+)'s to SQLite and as ([\w-]+)'s to Evolu$/u,
  async (world: Scenario, inSqlite: string, inEvolu: string) => {
    const folder = storeOf(world.folder);
    await mkdir(folder, { recursive: true });
    const fact = sliceAddedFact({ sliceName: "first" });
    const [first, second] = [agentSchema.parse(inSqlite), agentSchema.parse(inEvolu)];
    const id = await factId(fact, first);
    const sqlite = openSqliteStore(DALBO_SQLITE, sqliteIn(folder), first, TEN_SECONDS, NODE_TIMING);
    await sqlite.keep([{ id, author: first, fact }]);
    await sqlite[Symbol.asyncDispose]();
    const evolu = await openEvoluStore(DALBO_EVOLU, {
      folder: evoluFolderSchema.parse(join(folder, STORE_FILES.evolu)),
      author: second,
      relay: world.relay,
      clock: nodeClock,
      running: nodeProcesses.running,
    });
    await evolu.keep([{ id, author: second, fact }]);
    await evolu[Symbol.asyncDispose]();
  },
);

// A store gone wrong, started again as the rule says: its folder moved aside, never patched, and
// set up again with the set's store (slice-003a2c).
Given("the stores have been started again", async (world: Scenario) => {
  const folder = storeOf(world.folder);
  await rename(folder, `${folder}-gone-wrong`);
  const logs = logsOf(world.folder);
  if (existsSync(logs)) await rename(logs, `${logs}-gone-wrong`);
  await world.setUp(`pnpm dalbo init ${world.initStore()} --author ${MAINTAINER}`);
});

Given("facts copy has been run", async (world: Scenario) => {
  await world.setUp(`pnpm dalbo facts copy --author ${MAINTAINER}`);
});

// A plan whose words the scenario doesn't read: the template's, its title filled in.
Given(/^(\S+) holds a plan$/u, async (world: Scenario, path: string) => {
  const template = await readFile(world.path(join(PLANS, "TEMPLATE.md")), "utf8");
  await writeFile(world.path(path), template.replace(/^# .*$/mu, "# slice-NNN: A plan"));
});

// The template's plan with one part left out: its Affects line, or a heading (slice-002a2).
Given(
  /^(\S+) holds a plan without (its Affects line|"## [^"]+")$/u,
  async (world: Scenario, path: string, without: string) => {
    const template = await readFile(world.path(join(PLANS, "TEMPLATE.md")), "utf8");
    const gone =
      without === "its Affects line"
        ? /^Affects:.*\n/mu
        : new RegExp(`^${without.slice(1, -1)}\n`, "mu");
    await writeFile(
      world.path(path),
      template.replace(/^# .*$/mu, "# slice-NNN: A plan").replace(gone, ""),
    );
  },
);

// quickpickle has one list of steps for Given, When and Then, so this is both: before the
// scenario's command, a file there to start from; after it, the file's whole text.
Given(/^(\S+) holds:$/u, async (world: Scenario, path: string, text: DocString) => {
  const file = world.path(path);
  if (world.hasRun) {
    await expectShown(await readFile(file, "utf8"), text.toString());
    return;
  }
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${await expanded(text.toString(), storeWords())}\n`);
});

// The command.

When(/^I run "(.*)"$/u, async (world: Scenario, command: string) => {
  await world.runAsAsked(command);
});

When("I run:", async (world: Scenario, command: DocString) => {
  await world.runAsAsked(command.toString().trim());
});

// What came back.

Then("it prints:", async (world: Scenario, said: DocString) => {
  await expectShown(withoutCommandsRan(world.ran.stdout), said.toString());
});

Then("it prints the usage", async (world: Scenario) => {
  await expectShown(world.ran.stdout, "{{usage}}");
});

Then("it prints nothing", (world: Scenario) => {
  expect(world.ran.stdout).toBe("");
});

Then("it says on stderr:", async (world: Scenario, said: DocString) => {
  await expectShown(world.ran.stderr, said.toString());
});

Then("it exits {int}", (world: Scenario, code: number) => {
  expect(world.ran.code).toBe(code);
});

Then(NOTHING_WRITTEN, async (world: Scenario) => {
  expect(await world.storeCounts()).toEqual(world.counted);
});

// A read needs an author since slice-002a2: the maintainer's.
Then("slices lists:", async (world: Scenario, said: DocString) => {
  const { stdout } = await world.run(`pnpm dalbo slices --author ${MAINTAINER}`);
  await expectShown(stdout, said.toString());
});
