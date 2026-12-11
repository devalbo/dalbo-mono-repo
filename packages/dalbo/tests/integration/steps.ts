import { chmod, copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  After,
  type DataTable,
  type DocString,
  Given,
  QuickPickleWorld,
  setWorldConstructor,
  Then,
  When,
} from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import { type FilePath, filePathSchema } from "../../src/adapters/ports.ts";
import { relayAddressSchema } from "../../src/facts/relay.ts";
import { sliceStateSchema } from "../../src/facts/sliceSchema.ts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "../../src/facts/sqliteStore.ts";
import { STORE_FILES } from "../../src/facts/storeWhere.ts";
import { expanded } from "../helpers/featureTexts.ts";
import { asShown, commandSchema, readCommand } from "../helpers/featureWords.ts";
import {
  dalbo,
  freshFolder,
  freshWorkspace,
  type RealRun,
  relayForTests,
  storeOf,
} from "../helpers/realDalbo.ts";
import { type Counts, storeCounts } from "../helpers/storeCounts.ts";

/**
 * The features' steps (docs/dalbo/features/), all of them: each is named in slice-002a3's plan, as
 * slice-002a3a's amends it, and one is added only by a plan that names it. A `Given` says the
 * situation and knows the commands that make it (the Gherkin style guide's rule 2). They run the
 * real binary, each scenario in a workspace and store of its own, and never git: the `@e2e`
 * scenarios' steps are slice-002e's to define.
 */

const PLANS = join("docs", "dalbo", "plans");
const TEMPLATE = join(import.meta.dirname, "..", "..", "..", "..", PLANS, "TEMPLATE.md");
/** Who the set-up's writes are signed by. */
const MAINTAINER = "devalbo";
/** The step a scenario names to have its stores counted before its command. */
const NOTHING_WRITTEN = "nothing was written";

const viaRelay = relayForTests();

/** A scenario: its folder, what's read-only in it, what its last command did, and the stores before it. */
class Scenario extends QuickPickleWorld {
  private at: FilePath | null = null;
  private readonly locked: FilePath[] = [];
  private last: RealRun | null = null;
  private before: Counts | null = null;

  override async init(): Promise<void> {
    await super.init();
    this.at = await freshWorkspace();
    await mkdir(join(this.at, PLANS), { recursive: true });
    await copyFile(TEMPLATE, join(this.at, PLANS, "TEMPLATE.md"));
  }

  get folder(): FilePath {
    if (this.at === null) {
      throw new Error("the scenario has no folder yet");
    }
    return this.at;
  }

  /** What the scenario's command did. */
  get ran(): RealRun {
    if (this.last === null) {
      throw new Error("the scenario has run no command yet");
    }
    return this.last;
  }

  get hasRun(): boolean {
    return this.last !== null;
  }

  /** What the stores held just before the scenario's command. */
  get counted(): Counts {
    if (this.before === null) {
      throw new Error(`the stores weren't counted: the scenario has no "${NOTHING_WRITTEN}"`);
    }
    return this.before;
  }

  async leaveTheRepo(): Promise<void> {
    await this.remove();
    this.at = await freshFolder();
  }

  path(within: string): FilePath {
    return filePathSchema.parse(join(this.folder, within));
  }

  /** Runs a command; a slice command meets Evolu at the tests' relay. */
  run(command: string): Promise<RealRun> {
    const { vars, args } = readCommand(commandSchema.parse(command));
    const relay = args[0] === "slice" || args[0] === "slices" ? viaRelay() : [];
    return dalbo(this.folder, [...args, ...relay], vars);
  }

  /** Runs set-up that has to do what it says: it exits 0, or the scenario fails there. */
  async setUp(command: string): Promise<RealRun> {
    const run = await this.run(command);
    expect({ code: run.code, stdout: run.stdout, stderr: run.stderr }, command).toMatchObject({
      code: 0,
    });
    return run;
  }

  /** Runs the scenario's command, the stores counted first when it says nothing's written. */
  async runAsAsked(command: string): Promise<void> {
    if (this.info.steps.includes(NOTHING_WRITTEN)) {
      this.before = await this.storeCounts();
    }
    this.last = await this.run(command);
  }

  /** Every fact type's count in both stores, as `storeCounts` reads them. */
  storeCounts(): Promise<Counts> {
    return storeCounts(storeOf(this.folder), relayAddressSchema.parse(viaRelay()[1]));
  }

  /** Makes a folder and all in it read-only, until the scenario ends. */
  async lock(folder: FilePath): Promise<void> {
    await mkdir(folder, { recursive: true });
    const files = await readdir(folder, { recursive: true });
    for (const file of [...files.map((each) => join(folder, each)), folder]) {
      const path = filePathSchema.parse(file);
      await chmod(path, 0o555);
      this.locked.unshift(path);
    }
  }

  async remove(): Promise<void> {
    for (const path of this.locked) {
      await chmod(path, 0o755);
    }
    await rm(this.folder, { recursive: true, force: true });
  }
}

setWorldConstructor(Scenario);
After(async (world: Scenario) => {
  await world.remove();
});

/** The whole of an output, matched line for line (asShown); its last line's end is left off. */
const expectShown = async (shown: string, said: string): Promise<void> => {
  const whole = shown.replace(/\n$/u, "");
  expect(whole).toBe(asShown(await expanded(said), whole));
};

/** A slice add's command, its name quoted. */
const addOf = (name: string, parent: string): string =>
  `pnpm dalbo slice add --name "${name}"${parent === "" ? "" : ` --parent ${parent}`} --author ${MAINTAINER}`;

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
    const { stdout } = await world.setUp(addOf(name, parent));
    expect(stdout, `the table says ${name} is ${slice}`).toMatch(
      new RegExp(`^dalbo: ${slice} added `, "u"),
    );
  }
});

Given(/^(slice-\w+) has every child id taken$/u, async (world: Scenario, parent: string) => {
  for (const letter of "abcdefghijklmnopqrstuvwxyz") {
    await world.setUp(addOf(`part ${letter}`, parent));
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

// A plan whose words the scenario doesn't read: the template's, its title filled in.
Given(/^(\S+) holds a plan$/u, async (world: Scenario, path: string) => {
  const template = await readFile(world.path(join(PLANS, "TEMPLATE.md")), "utf8");
  await writeFile(world.path(path), template.replace(/^# .*$/mu, "# slice-NNN: A plan"));
});

// quickpickle has one list of steps for Given, When and Then, so this is both: before the
// scenario's command, a file there to start from; after it, the file's whole text.
Given(/^(\S+) holds:$/u, async (world: Scenario, path: string, text: DocString) => {
  const file = world.path(path);
  if (world.hasRun) {
    await expectShown(await readFile(file, "utf8"), text.toString());
    return;
  }
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${await expanded(text.toString())}\n`);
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
  await expectShown(world.ran.stdout, said.toString());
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

const factTypeSchema = z.enum(["slice", "sliceUpdate", "sliceStarted"]);

Then(
  /^the store holds (\d+) (\w+) facts$/u,
  async (world: Scenario, count: string, type: string) => {
    const file = join(storeOf(world.folder), STORE_FILES.sqlite);
    const asked = factTypeSchema.parse(type);
    // Opening a store makes it, so one that isn't there is left so: it holds nothing.
    if (!existsSync(file)) {
      expect(0).toBe(Number(count));
      return;
    }
    const store = openSqliteStore(DALBO_SQLITE, sqliteFileSchema.parse(file), null);
    const facts = await store.list(asked);
    await store.close();
    expect(facts).toHaveLength(Number(count));
  },
);

Then("slices lists:", async (world: Scenario, said: DocString) => {
  const { stdout } = await world.run("pnpm dalbo slices");
  await expectShown(stdout, said.toString());
});
