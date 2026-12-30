import { join } from "node:path";
import { type DocString, Then, When } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import { type Agent, agentSchema } from "dalbo-facts";
import { type ToolInput, toolInputSchema } from "#src/adapters/ports.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { setStoreId } from "#tests/helpers/sets/setStore.ts";
import { pollHook } from "#tests/helpers/realDalbo.ts";
import { reading, type Said, saidSchema, wordsOf } from "#tests/integration/steps/reading.ts";

/**
 * The poll hook's bin as Claude Code runs it (slice-012d, Design 7): its input on stdin, the
 * session's two variables set, the set's store. H2's runs by hand, held as cases (cl-vk7's msg 229,
 * 6; building.md 2.4).
 */

interface HookSession {
  readonly clanker: Agent | "";
  readonly author: Agent | "";
  /** More of the session's environment: `NODE_OPTIONS`, where a scenario stands in for `poll`. */
  readonly more?: Parameters<typeof pollHook>[2];
}

const given = async (world: Scenario, input: ToolInput, session: HookSession): Promise<void> => {
  world.ranAlready(
    await pollHook(world.folder, input, {
      DALBO_STORE: setStoreId(),
      DALBO_CLANKER: session.clanker,
      DALBO_AUTHOR: session.author,
      ...session.more,
    }),
  );
};

const submitted = (world: Scenario, prompt: Said, session: HookSession): Promise<void> => {
  const input = JSON.stringify({ hook_event_name: "UserPromptSubmit", prompt });
  return given(world, toolInputSchema.parse(input), session);
};

/**
 * `NODE_OPTIONS` that stands in for the `poll` the hook runs, and for nothing else: the hook's own
 * process loads the preload too, and its script isn't `dalbo.ts` (contract answer 80's last rows).
 */
const POLL_STAND_IN = {
  NODE_OPTIONS: `--import=${join(import.meta.dirname, "pollStandIn.ts")}`,
};

When(
  /^(\S+)'s session submits "(.*)"$/u,
  reading(wordsOf([agentSchema, saidSchema]), async (world, agent, prompt) => {
    await submitted(world, prompt, { clanker: agent, author: agent });
  }),
);

const variableSchema = z.enum(["DALBO_CLANKER", "DALBO_AUTHOR"]);

When(
  /^(\S+)'s session, its (DALBO_CLANKER|DALBO_AUTHOR) empty, submits "(.*)"$/u,
  reading(
    wordsOf([agentSchema, variableSchema, saidSchema]),
    async (world, agent, empty, prompt) => {
      const clanker = empty === "DALBO_CLANKER" ? "" : agent;
      await submitted(world, prompt, { clanker, author: empty === "DALBO_AUTHOR" ? "" : agent });
    },
  ),
);

When(
  /^(\S+)'s session gives the hook "(.*)"$/u,
  reading(wordsOf([agentSchema, toolInputSchema]), async (world, agent, input) => {
    await given(world, input, { clanker: agent, author: agent });
  }),
);

When(
  /^(\S+)'s session submits "(.*)", poll (never ending|exiting \d+)$/u,
  reading(wordsOf([agentSchema, saidSchema, saidSchema]), async (world, agent, prompt, how) => {
    const code = how === "never ending" ? "never" : how.replace("exiting ", "");
    const more = { ...POLL_STAND_IN, TEST_POLL_STAND_IN: code };
    await submitted(world, prompt, { clanker: agent, author: agent, more });
  }),
);

Then("the hook lets the prompt through, silent", (world: Scenario) => {
  expect({ code: world.ran.code, stdout: world.ran.stdout }).toStrictEqual({ code: 0, stdout: "" });
});

// `systemMessage` alone: plain text on stdout, or any other field, could reach the model.
Then(
  /^the hook lets the prompt through, saying "(.*)"$/u,
  reading(wordsOf([saidSchema]), (world, line) => {
    expect(world.ran.code).toBe(0);
    expect(world.ran.stdout).not.toBe("");
    expect(JSON.parse(world.ran.stdout)).toStrictEqual({ systemMessage: line });
  }),
);

Then("the hook blocks the prompt, showing:", (world: Scenario, shown: DocString) => {
  expect(world.ran.code).toBe(0);
  expect(JSON.parse(world.ran.stdout)).toStrictEqual({
    decision: "block",
    reason: shown.toString(),
    hookSpecificOutput: { hookEventName: "UserPromptSubmit", suppressOriginalPrompt: true },
  });
});
