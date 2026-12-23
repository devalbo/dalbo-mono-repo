import { defaultConfig, Given, gherkinStep, When } from "quickpickle";
import { expect, it, type TestContext } from "vitest";
import { Scenario } from "../../../helpers/featureWorld.ts";
import { RELAY_WITH_LOGIN } from "../../../helpers/parts.ts";
import "../steps.ts";
import "./failedSteps.ts";

/** What a step that fails shows of the command it failed on (slice-031a, item 219), on the real binary. */

const SPAWNS_MS = 60_000;

Given("set up by {string}", async (world: Scenario, command: string) => {
  await world.setUp(command);
});
When("nothing is run", () => {});

type Step = readonly [type: "Context" | "Action" | "Outcome", step: string, doc?: string];

/** Runs the steps as a feature's are run, and gives the message of the first that fails. */
const failureOf = async (context: TestContext, steps: readonly Step[]): Promise<string> => {
  process.env["DALBO_FEATURE_STORE"] = "sqlite";
  const config = { ...defaultConfig, stepTimeout: SPAWNS_MS };
  const info = { config, feature: "f", scenario: "s", tags: [], steps: steps.map(([, s]) => s) };
  const world = new Scenario(context, { ...info, common: { info } });
  await world.init();
  for (const [at, [type, step, doc]] of steps.entries()) {
    const data = doc === undefined ? undefined : { content: doc };
    try {
      await gherkinStep(type, step, world, at + 1, at + 1, undefined, data);
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
  }
  return "no step failed";
};

const REFUSED = "pnpm dalbo slices --author devalbo";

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
