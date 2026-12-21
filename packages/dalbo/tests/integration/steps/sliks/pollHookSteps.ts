import { type DocString, Then, When } from "quickpickle";
import { expect } from "vitest";
import { type Scenario, setStore } from "../../../helpers/featureWorld.ts";
import { pollHook } from "../../../helpers/realDalbo.ts";

/**
 * The poll hook's bin as Claude Code runs it (slice-012d, Design 7): its input on stdin, the
 * session's two variables set, the set's store. H2's runs by hand, held as cases (cl-vk7's msg 229,
 * 6; building.md 2.4).
 */

const submitted = async (
  world: Scenario,
  prompt: string,
  session: { readonly clanker: string; readonly author: string },
): Promise<void> => {
  const input = JSON.stringify({ hook_event_name: "UserPromptSubmit", prompt });
  world.ranAlready(
    await pollHook(world.folder, input, {
      DALBO_STORE: setStore(),
      DALBO_CLANKER: session.clanker,
      DALBO_AUTHOR: session.author,
    }),
  );
};

When(
  /^(\S+)'s session submits "(.*)"$/u,
  async (world: Scenario, agent: string, prompt: string) => {
    await submitted(world, prompt, { clanker: agent, author: agent });
  },
);

When(
  /^(\S+)'s session, its (DALBO_CLANKER|DALBO_AUTHOR) empty, submits "(.*)"$/u,
  async (world: Scenario, agent: string, empty: string, prompt: string) => {
    const clanker = empty === "DALBO_CLANKER" ? "" : agent;
    await submitted(world, prompt, { clanker, author: empty === "DALBO_AUTHOR" ? "" : agent });
  },
);

Then("the hook lets the prompt through", (world: Scenario) => {
  expect({ code: world.ran.code, stdout: world.ran.stdout }).toEqual({ code: 0, stdout: "" });
});

Then("the hook blocks the prompt, showing:", (world: Scenario, shown: DocString) => {
  expect(world.ran.code).toBe(0);
  expect(JSON.parse(world.ran.stdout)).toEqual({
    decision: "block",
    reason: shown.toString(),
    hookSpecificOutput: { hookEventName: "UserPromptSubmit", suppressOriginalPrompt: true },
  });
});
