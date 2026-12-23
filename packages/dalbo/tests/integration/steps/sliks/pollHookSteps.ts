import { join } from "node:path";
import { type DocString, Then, When } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { setStoreId } from "../../../helpers/sets/setStore.ts";
import { pollHook } from "../../../helpers/realDalbo.ts";

/**
 * The poll hook's bin as Claude Code runs it (slice-012d, Design 7): its input on stdin, the
 * session's two variables set, the set's store. H2's runs by hand, held as cases (cl-vk7's msg 229,
 * 6; building.md 2.4).
 */

interface HookSession {
  readonly clanker: string;
  readonly author: string;
  /** More of the session's environment: `NODE_OPTIONS`, where a scenario stands in for `poll`. */
  readonly more?: Readonly<Record<string, string>>;
}

const given = async (world: Scenario, input: string, session: HookSession): Promise<void> => {
  world.ranAlready(
    await pollHook(world.folder, input, {
      DALBO_STORE: setStoreId(),
      DALBO_CLANKER: session.clanker,
      DALBO_AUTHOR: session.author,
      ...session.more,
    }),
  );
};

const submitted = (world: Scenario, prompt: string, session: HookSession): Promise<void> =>
  given(world, JSON.stringify({ hook_event_name: "UserPromptSubmit", prompt }), session);

/**
 * `NODE_OPTIONS` that stands in for the `poll` the hook runs, and for nothing else: the hook's own
 * process loads the preload too, and its script isn't `dalbo.ts` (contract answer 80's last rows).
 */
const POLL_STAND_IN = {
  NODE_OPTIONS: `--import=${join(import.meta.dirname, "pollStandIn.ts")}`,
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

When(
  /^(\S+)'s session gives the hook "(.*)"$/u,
  async (world: Scenario, agent: string, input: string) => {
    await given(world, input, { clanker: agent, author: agent });
  },
);

When(
  /^(\S+)'s session submits "(.*)", poll (never ending|exiting \d+)$/u,
  async (world: Scenario, agent: string, prompt: string, how: string) => {
    const code = how === "never ending" ? "never" : how.replace("exiting ", "");
    const more = { ...POLL_STAND_IN, TEST_POLL_STAND_IN: code };
    await submitted(world, prompt, { clanker: agent, author: agent, more });
  },
);

Then("the hook lets the prompt through, silent", (world: Scenario) => {
  expect({ code: world.ran.code, stdout: world.ran.stdout }).toEqual({ code: 0, stdout: "" });
});

// `systemMessage` alone: plain text on stdout, or any other field, could reach the model.
Then(/^the hook lets the prompt through, saying "(.*)"$/u, (world: Scenario, line: string) => {
  expect(world.ran.code).toBe(0);
  expect(world.ran.stdout).not.toBe("");
  expect(JSON.parse(world.ran.stdout)).toEqual({ systemMessage: line });
});

Then("the hook blocks the prompt, showing:", (world: Scenario, shown: DocString) => {
  expect(world.ran.code).toBe(0);
  expect(JSON.parse(world.ran.stdout)).toEqual({
    decision: "block",
    reason: shown.toString(),
    hookSpecificOutput: { hookEventName: "UserPromptSubmit", suppressOriginalPrompt: true },
  });
});
