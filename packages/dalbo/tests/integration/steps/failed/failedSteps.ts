import { After, BeforeStep } from "quickpickle";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import {
  type CommandRun,
  commandsOf,
  commandsRun,
  freshCommands,
  shownOf,
} from "#tests/helpers/scenarioOutput.ts";
import { stepBegins } from "./timesSteps.ts";

/**
 * A failed step shows what dalbo printed (slice-031a, item 219): the commands the step itself ran;
 * or, for one that ran none, a `Then` reading what came back, the scenario's own command, `I run`'s, and
 * those of the last step that ran any, where that's another. Never another scenario's. Said
 * here, once, whatever the step compared: Vitest's own diff leaves out what matched.
 */

/** What the last step to run a command ran, by scenario. */
const lastRan = new WeakMap<Scenario, readonly CommandRun[]>();

/** The commands to show for the step the scenario is at. */
const toShow = (world: Scenario): readonly CommandRun[] => {
  const now = commandsRun();
  if (now.length > 0) return now;
  const own = world.hasRun ? commandsOf(world.ran) : [];
  return [...new Set([...own, ...(lastRan.get(world) ?? [])])];
};

BeforeStep((world: Scenario) => {
  stepBegins(world);
  // At a scenario's first step, what's been run is the scenario before's.
  const before = commandsRun();
  if (!lastRan.has(world)) lastRan.set(world, []);
  else if (before.length > 0) lastRan.set(world, before);
  freshCommands();
  return Promise.resolve();
});

// Before the other `After`s, any of which may throw an error of its own.
After({
  weight: -1,
  f: (world: Scenario) => {
    const error: unknown = world.info.errors.at(-1);
    if (error instanceof Error) {
      const shown = toShow(world).map((run) => shownOf(run));
      error.message = [error.message, ...shown].join("\n\n");
    }
    return Promise.resolve();
  },
});
