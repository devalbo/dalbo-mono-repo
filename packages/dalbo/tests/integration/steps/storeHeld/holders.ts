import { After } from "quickpickle";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { type Other, started } from "../../../helpers/locks/otherProcess.ts";

/** The other processes a scenario has running, each let go when it says, or as it ends. */

const others = new WeakMap<Scenario, Other[]>();

/** `other` the scenario's, let go at its end if it isn't before. */
export const heldBy = (world: Scenario, other: Other): void => {
  others.set(world, [...(others.get(world) ?? []), other]);
};

/** Every process the scenario has holding something, let go, and ended. */
export const letGo = async (world: Scenario): Promise<void> => {
  const held = others.get(world) ?? [];
  others.delete(world);
  await Promise.all(held.map((other) => other.letGo()));
};

After(letGo);

/** A process that does nothing till it's let go: a making folder's maker. */
export const idling = (): Promise<Other> =>
  started(["-e", 'process.stdout.write("ready\\n"); process.stdin.resume();']);

/** The id of a process that has ended. */
export const goneProcess = async (): Promise<Other["pid"]> => {
  const other = await idling();
  await other.letGo();
  return other.pid;
};
