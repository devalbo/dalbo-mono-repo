import { defaultConfig, Given, gherkinStep, When } from "quickpickle";
import { expect, it, type TestContext } from "vitest";
import type { z } from "zod";
import { Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema } from "#tests/helpers/featureWords.ts";
import { reading, type Said, saidSchema, wordsOf } from "#tests/integration/steps/reading.ts";
import { RELAY_WITH_LOGIN } from "dalbo-facts/shared-test";
import "#tests/integration/steps/steps.ts";
import "./failedSteps.ts";

/** What a step that fails shows of the command it failed on (slice-031a, item 219), on the real binary. */

const SPAWNS_MS = 60_000;
const REFUSED = "pnpm dalbo slices --author devalbo";

Given(
  "set up by {string}",
  reading(wordsOf([commandSchema]), async (world, command) => {
    await world.setUp(command);
  }),
);
When("nothing is run", () => {});
Given("dalbo is run besides", async (world: Scenario) => {
  await world.run(REFUSED);
});
Given("it fails, having run nothing", () => {
  throw new Error("failed here");
});

/** A step's words as a test writes them, before they're read. */
type StepWords = z.input<typeof saidSchema>;
type Step = readonly [type: "Context" | "Action" | "Outcome", step: StepWords, doc?: StepWords];

/** Runs the steps as a feature's are run, and gives the message of the first that fails. */
const failureOf = async (context: TestContext, given: readonly Step[]): Promise<Said> => {
  const steps = given.map(([type, step, doc]) => ({
    type,
    step: saidSchema.parse(step),
    data: doc === undefined ? undefined : { content: saidSchema.parse(doc) },
  }));
  process.env["DALBO_FEATURE_STORE"] = "sqlite";
  const config = { ...defaultConfig, stepTimeout: SPAWNS_MS };
  const info = {
    config,
    feature: "f",
    scenario: "s",
    tags: [],
    steps: steps.map(({ step }) => step),
  };
  const world = new Scenario(context, { ...info, common: { info } });
  await world.init();
  for (const [at, { type, step, data }] of steps.entries()) {
    try {
      await gherkinStep(type, step, world, at + 1, at + 1, undefined, data);
    } catch (error) {
      return saidSchema.parse(error instanceof Error ? error.message : String(error));
    }
  }
  return saidSchema.parse("no step failed");
};

it(
  "a setup step's: the command, its exit, and all it printed",
  async (context) => {
    const said = await failureOf(context, [["Context", `set up by "${REFUSED}"`]]);
    expect(said).toMatch(/^ran: DALBO_STORE=sqlite dalbo slices --author devalbo --relay /mu);
    expect(said).toMatch(/^exit: 2\nstdout:\ndalbo: [A-Z_]+: .+\n {2}.+\nstderr: nothing$/mu);
  },
  SPAWNS_MS,
);

it(
  "a Then's: the command run before it, though steps came between, its secrets hidden",
  async (context) => {
    const said = await failureOf(context, [
      ["Action", "I run:", `pnpm dalbo slices --author devalbo --relay ${RELAY_WITH_LOGIN}`],
      ["Action", "nothing is run"],
      ["Outcome", "it exits 7"],
    ]);
    expect(said).toContain("it exits 7 (#3)");
    expect(said).toMatch(
      /^ran: DALBO_STORE=sqlite dalbo slices --author devalbo --relay <withheld/mu,
    );
    expect(said).toMatch(/^exit: 2\nstdout:\ndalbo: /mu);
    expect(said).not.toContain(RELAY_WITH_LOGIN);
  },
  SPAWNS_MS,
);

it(
  "a scenario's that has run nothing: no command, never the scenario before's",
  async (context) => {
    const before = await failureOf(context, [["Action", "I run:", REFUSED]]);
    expect(before).toBe("no step failed");
    const said = await failureOf(context, [["Context", "it fails, having run nothing"]]);
    expect(said).toContain("failed here");
    expect(said).not.toContain("ran: ");
  },
  SPAWNS_MS,
);

it(
  "a Then's after another that ran dalbo itself: the scenario's own command first, then that one's",
  async (context) => {
    const said = await failureOf(context, [
      ["Action", "I run:", "pnpm dalbo help"],
      ["Context", "dalbo is run besides"],
      ["Outcome", "it exits 7"],
    ]);
    expect(said.match(/^ran: DALBO_STORE=sqlite dalbo \w+/gmu)).toStrictEqual([
      "ran: DALBO_STORE=sqlite dalbo help",
      "ran: DALBO_STORE=sqlite dalbo slices",
    ]);
  },
  SPAWNS_MS,
);
