import { chmod, copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  After,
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
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "../../src/facts/sqliteStore.ts";
import { STORE_FILES } from "../../src/facts/storeWhere.ts";
import { asShown, commandSchema, readCommand } from "../helpers/featureWords.ts";
import {
  dalbo,
  freshFolder,
  freshWorkspace,
  type RealRun,
  relayForTests,
  storeOf,
} from "../helpers/realDalbo.ts";

/**
 * The features' steps (docs/dalbo/features/), all of them: each is named in slice-002a3's plan,
 * and one is added only by a plan that names it. They run the real binary, each scenario in a
 * workspace and store of its own, and never git.
 */

const PLANS = join("docs", "dalbo", "plans");
const TEMPLATE = join(import.meta.dirname, "..", "..", "..", "..", PLANS, "TEMPLATE.md");

const viaRelay = relayForTests();

/** A scenario: its folder, what's read-only in it, and what its last command did. */
class Scenario extends QuickPickleWorld {
  private at: FilePath | null = null;
  private readonly locked: FilePath[] = [];
  private last: RealRun | null = null;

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

  async leaveTheRepo(): Promise<void> {
    await this.remove();
    this.at = await freshFolder();
  }

  path(within: string): FilePath {
    return filePathSchema.parse(join(this.folder, within));
  }

  /** Runs a scenario's command; a slice command meets Evolu at the tests' relay. */
  run(command: string): Promise<RealRun> {
    const { vars, args } = readCommand(commandSchema.parse(command));
    const relay = args[0] === "slice" || args[0] === "slices" ? viaRelay() : [];
    return dalbo(this.folder, [...args, ...relay], vars);
  }

  async runAsAsked(command: string): Promise<void> {
    this.last = await this.run(command);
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
const expectShown = (shown: string, said: string): void => {
  const whole = shown.replace(/\n$/u, "");
  expect(whole).toBe(asShown(said, whole));
};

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

// A command that's set-up: it has to do what it says.
Given(/^I have run "(.*)"$/u, async (world: Scenario, command: string) => {
  const { code, stdout, stderr } = await world.run(command);
  expect({ code, stdout, stderr }, command).toMatchObject({ code: 0 });
});

When(/^I run "(.*)"$/u, async (world: Scenario, command: string) => {
  await world.runAsAsked(command);
});

Then("it prints:", (world: Scenario, said: DocString) => {
  expectShown(world.ran.stdout, said.toString());
});

Then("it prints nothing", (world: Scenario) => {
  expect(world.ran.stdout).toBe("");
});

Then("it says on stderr:", (world: Scenario, said: DocString) => {
  expectShown(world.ran.stderr, said.toString());
});

Then("it exits {int}", (world: Scenario, code: number) => {
  expect(world.ran.code).toBe(code);
});

// quickpickle has one list of steps for Given, When and Then, so this is both of the plan's:
// before the scenario's command, a file there to start from; after it, the file's whole text.
Given(/^(\S+) holds:$/u, async (world: Scenario, path: string, text: DocString) => {
  const file = world.path(path);
  if (world.hasRun) {
    expectShown(await readFile(file, "utf8"), text.toString());
    return;
  }
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${text.toString()}\n`);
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
  expectShown(stdout, said.toString());
});
