import { counted, shownWords } from "dalbo-brands";
import {
  exitCodeSchema,
  agentSchema,
  filePathSchema,
  noteSchema,
  type SliceId,
  sliceIdSchema,
  type SliceName,
  sliceNameSchema,
  sliceStateSchema,
  STORE_FILES,
} from "dalbo-facts";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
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
import { existsSync } from "node:fs";
import { MAINTAINER, NOTHING_WRITTEN, PLANS, Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema } from "#tests/helpers/featureWords.ts";
import { reading, saidSchema, textSchema, wordsOf } from "./reading.ts";
import { storeWords } from "#tests/helpers/sets/setStore.ts";
import { expanded } from "#tests/helpers/featureTexts.ts";
import { expectShown } from "#tests/helpers/sets/shown.ts";
import { expectSetStores } from "#tests/helpers/sets/world/onlyItsStores.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { logsOf } from "#tests/helpers/jsonStoreHeld.ts";
import { withoutCommandsRan } from "#tests/helpers/scenarioOutput.ts";

/**
 * The features' steps (docs/dalbo/features/), all of them: each is named in slice-002a3's plan, as
 * slice-002a3a's amends it, and one is added only by a plan that names it. A `Given` says the
 * situation and knows the commands that make it (the Gherkin style guide's rule 2). They run the
 * real binary, each scenario in a workspace and store of its own, and never git: one that needs git
 * has a stand-in first on its `PATH`, by a step of its own (`records/starts/branchSteps.ts`).
 */

setWorldConstructor(Scenario);
After(async (world: Scenario) => {
  try {
    expectSetStores(world.folder);
  } finally {
    await world.remove();
  }
});

/** A slice add's command, its name quoted. */
// A purpose subslice (its id ends in one) is added with `--purpose`, as only it can be.
const addOf = (slice: SliceId, name: SliceName, parent: SliceId | null) => {
  const purpose = /\.(implementation|verification|reconciliation)$/u.exec(slice)?.[1];
  const added = `--name "${name}"${parent === null ? "" : ` --parent ${parent}`}`;
  const asked = purpose === undefined ? added : `--purpose ${purpose} ${added}`;
  return commandSchema.parse(`pnpm dalbo slice add ${asked} --author ${MAINTAINER}`);
};

// The situation.

Given("I am outside the repo", async (world: Scenario) => {
  await world.leaveTheRepo();
});

const majorSchema = counted("Node's major version", z.int().positive());

Given(
  "the repo's .nvmrc asks for Node {int}",
  reading(wordsOf([majorSchema]), async (world, major) => {
    await writeFile(world.path(".nvmrc"), `${String(major)}\n`);
  }),
);

Given("the store's Evolu folder is read-only", async (world: Scenario) => {
  await world.lock(world.path(join("store", STORE_FILES.evolu)));
});

// The database file alone: the folder, and all else in it, as it was.
Given("the store's SQLite file is read-only", async (world: Scenario) => {
  await world.lockAlone(world.path(join("store", STORE_FILES.sqlite)));
});

Given("the plans folder is read-only", async (world: Scenario) => {
  await world.lock(world.path(PLANS));
});

const addedRowSchema = z.object({
  slice: sliceIdSchema,
  name: sliceNameSchema,
  parent: z.union([z.literal("").transform(() => null), sliceIdSchema]).prefault(""),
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

Given(
  /^(slice-\w+) has every child id taken$/u,
  reading(wordsOf([sliceIdSchema]), async (world, parent) => {
    for (const letter of "abcdefghijklmnopqrstuvwxyz") {
      await world.setUp(addOf(parent, sliceNameSchema.parse(`part ${letter}`), parent));
    }
  }),
);

Given(
  /^(slice-\w+) is ([\w-]+)$/u,
  reading(wordsOf([sliceIdSchema, sliceStateSchema]), async (world, slice, state) => {
    await world.setUp(`pnpm dalbo slice set ${slice} --state ${state} --author ${MAINTAINER}`);
  }),
);

Given(
  /^(slice-\w+) is assigned to ([\w-]+)$/u,
  reading(wordsOf([sliceIdSchema, agentSchema]), async (world, slice, agent) => {
    await world.setUp(`pnpm dalbo slice assign ${slice} ${agent} --author ${MAINTAINER}`);
  }),
);

// One store alone, as a write half taken leaves it (slice-002a2): through `DALBO_STORE`.
Given(
  /^(slice-\w+) "(.+)" has been added to (SQLite|Evolu) alone$/u,
  reading(
    wordsOf([sliceIdSchema, sliceNameSchema, z.enum(["SQLite", "Evolu"])]),
    async (world, slice, name, where) => {
      const { stdout } = await world.setUp(
        `DALBO_STORE=${where.toLowerCase()} pnpm dalbo slice add --name "${name}" --author ${MAINTAINER}`,
      );
      expect(stdout).toMatch(new RegExp(`^dalbo: ${slice} added `, "u"));
    },
  ),
);

Given(
  /^(slice-\w+) has been taken by ([\w-]+), with the note "(.+)", in SQLite alone$/u,
  reading(wordsOf([sliceIdSchema, agentSchema, noteSchema]), async (world, slice, agent, note) => {
    await world.setUp(
      `DALBO_STORE=sqlite pnpm dalbo slice set ${slice} --owner ${agent} --note "${note}" --author ${agent}`,
    );
  }),
);

Given(
  /^(slice-\w+) is ([\w-]+), set by ([\w-]+)$/u,
  reading(
    wordsOf([sliceIdSchema, sliceStateSchema, agentSchema]),
    async (world, slice, state, agent) => {
      await world.setUp(`pnpm dalbo slice set ${slice} --state ${state} --author ${agent}`);
    },
  ),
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
Given(
  /^(\S+) holds a plan$/u,
  reading(wordsOf([filePathSchema]), async (world, path) => {
    const template = await readFile(world.path(join(PLANS, "TEMPLATE.md")), "utf8");
    await writeFile(world.path(path), template.replace(/^# .*$/mu, "# slice-NNN: A plan"));
  }),
);

// The template's plan with one part left out: its Affects line, or a heading (slice-002a2).
Given(
  /^(\S+) holds a plan without (its Affects line|"## [^"]+")$/u,
  reading(wordsOf([filePathSchema, saidSchema]), async (world, path, without) => {
    const template = await readFile(world.path(join(PLANS, "TEMPLATE.md")), "utf8");
    const gone =
      without === "its Affects line"
        ? /^Affects:.*\n/mu
        : new RegExp(`^${without.slice(1, -1)}\n`, "mu");
    await writeFile(
      world.path(path),
      template.replace(/^# .*$/mu, "# slice-NNN: A plan").replace(gone, ""),
    );
  }),
);

// quickpickle has one list of steps for Given, When and Then, so this is both: before the
// scenario's command, a file there to start from; after it, the file's whole text.
Given(
  /^(\S+) holds:$/u,
  reading(wordsOf([filePathSchema, textSchema]), async (world, path, text) => {
    const file = world.path(path);
    if (world.hasRun) {
      const held = await readFile(file, "utf8");
      await expectShown(shownWords(held), shownWords(text));
      return;
    }
    await mkdir(dirname(file), { recursive: true });
    const whole = await expanded(text, storeWords());
    await writeFile(file, `${whole}\n`);
  }),
);

Then(
  /^(?<folder>\S+) holds only (?<name>\S+)$/u,
  reading(wordsOf([filePathSchema, filePathSchema]), async (world, folder, name) => {
    const names = await readdir(world.path(folder));
    expect(names).toStrictEqual([name]);
  }),
);

// The command.

When(
  /^I run "(.*)"$/u,
  reading(wordsOf([commandSchema]), async (world, command) => {
    await world.runAsAsked(command);
  }),
);

When("I run:", async (world: Scenario, command: DocString) => {
  await world.runAsAsked(command.toString().trim());
});

// What came back.

Then("it prints:", async (world: Scenario, said: DocString) => {
  await expectShown(shownWords(withoutCommandsRan(world.ran.stdout)), shownWords(said.toString()));
});

Then("it prints the usage", async (world: Scenario) => {
  await expectShown(shownWords(world.ran.stdout), shownWords("{{usage}}"));
});

Then("it prints nothing", (world: Scenario) => {
  expect(world.ran.stdout).toBe("");
});

Then("it says on stderr:", async (world: Scenario, said: DocString) => {
  await expectShown(shownWords(world.ran.stderr), shownWords(said.toString()));
});

Then(
  "it exits {int}",
  reading(wordsOf([exitCodeSchema]), (world, code) => {
    expect(world.ran.code).toBe(code);
  }),
);

Then(NOTHING_WRITTEN, async (world: Scenario) => {
  const storeCounts = await world.storeCounts();
  expect(storeCounts).toStrictEqual(world.counted);
});

// A read needs an author since slice-002a2: the maintainer's.
Then("slices lists:", async (world: Scenario, said: DocString) => {
  const { stdout } = await world.run(`pnpm dalbo slices --author ${MAINTAINER}`);
  await expectShown(shownWords(stdout), shownWords(said.toString()));
});
