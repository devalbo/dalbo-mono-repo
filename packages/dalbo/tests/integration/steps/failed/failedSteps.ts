import { After, BeforeStep } from "quickpickle";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import {
  type CommandRun,
  commandsRun,
  freshCommands,
  shownOf,
} from "../../../helpers/scenarioOutput.ts";

/**
 * A failed step shows what dalbo printed (slice-031a, item 219): the commands the step itself ran,
 * or, for one that ran none, a `Then` reading what came back, those of the last step that did. Said
 * here, once, whatever the step compared: Vitest's own diff leaves out what matched.
 */

/** What the last step to run a command ran, by scenario. */
const lastRan = new WeakMap<Scenario, readonly CommandRun[]>();

/** The commands to show for the step the scenario is at. */
const toShow = (world: Scenario): readonly CommandRun[] => {
  const now = commandsRun();
  return now.length > 0 ? now : (lastRan.get(world) ?? []);
};

BeforeStep((world: Scenario) => {
  lastRan.set(world, toShow(world));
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
