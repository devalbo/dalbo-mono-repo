import { type DataTable, Then, When } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema, type FeatureCommand } from "#tests/helpers/featureWords.ts";
import type { RealRun } from "#tests/helpers/realDalbo.ts";

/** Commands started together (slice-033's contract, cases 14 and 18): each one's exit and words kept. */

interface Together extends RealRun {
  readonly command: FeatureCommand;
}
const together = new WeakMap<Scenario, readonly Together[]>();

When("these are run at once:", async (world: Scenario, table: DataTable) => {
  const commands = table.raw().map(([command]) => commandSchema.parse(command));
  const runs = await Promise.all(
    commands.map(async (command) => {
      const ran = await world.run(command);
      return { command, ...ran };
    }),
  );
  together.set(world, [...(together.get(world) ?? []), ...runs]);
});

Then("each of them exits 0", (world: Scenario) => {
  const runs = together.get(world) ?? [];
  expect(runs).not.toStrictEqual([]);
  // Every side's, when one fails: which it met is in the other's.
  const story = runs
    .map(({ command, code, stdout, stderr }) => `${command}: ${String(code)}\n${stdout}${stderr}`)
    .join("\n");
  expect(
    runs.filter(({ code }) => code !== 0).map(({ command }) => command),
    story,
  ).toStrictEqual([]);
});
