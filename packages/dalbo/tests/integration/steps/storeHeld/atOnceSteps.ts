import { type DataTable, Then, When } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import type { RealRun } from "../../../helpers/realDalbo.ts";

/** Commands started together (slice-033's contract, cases 14 and 18): each one's exit and words kept. */

const together = new WeakMap<Scenario, readonly (RealRun & { readonly command: string })[]>();

When("these are run at once:", async (world: Scenario, table: DataTable) => {
  const commands = table.raw().map(([command = ""]) => command);
  const runs = await Promise.all(
    commands.map(async (command) => ({ command, ...(await world.run(command)) })),
  );
  together.set(world, [...(together.get(world) ?? []), ...runs]);
});

Then("each of them exits 0", (world: Scenario) => {
  const runs = together.get(world) ?? [];
  expect(runs).not.toEqual([]);
  // Every side's, when one fails: which it met is in the other's.
  const story = runs
    .map(({ command, code, stdout, stderr }) => `${command}: ${String(code)}\n${stdout}${stderr}`)
    .join("\n");
  expect(
    runs.filter(({ code }) => code !== 0).map(({ command }) => command),
    story,
  ).toEqual([]);
});
