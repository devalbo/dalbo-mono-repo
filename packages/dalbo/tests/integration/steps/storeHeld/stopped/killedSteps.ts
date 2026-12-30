import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Inferred, ShownWords } from "dalbo-brands";
import { type Agent, agentSchema, type CommandName, commandNameSchema } from "dalbo-facts";
import { type DataTable, Then } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { type Said, saidSchema } from "#tests/integration/steps/reading.ts";

/** The reports of commands that were killed with a lock (slice-062g, Design 10), read as a person would, by their files. */

const writingSchema = z.looseObject({
  rows: z.array(z.looseObject({ type: saidSchema })),
  settled: z.looseObject({ had: z.array(saidSchema), by: agentSchema }).nullable(),
});
/** What a scenario asks of one: its contract holds the rest. */
const killedSchema = z.looseObject({
  is: z.literal("killed"),
  clanker: agentSchema.nullable(),
  command: commandNameSchema,
  locks: z.array(z.looseObject({ lock: saidSchema })),
  writing: writingSchema.nullable(),
  found: z.looseObject({ clanker: agentSchema.nullable(), command: commandNameSchema }),
});
type Killed = Inferred<typeof killedSchema>;

const killedIn = (world: Scenario): readonly Killed[] => {
  const folder = join(storeOf(world.folder), "trouble");
  const names = existsSync(folder) ? readdirSync(folder) : [];
  return names
    .filter((name) => name.endsWith(".json"))
    .map((name) => z.json().parse(JSON.parse(readFileSync(join(folder, name), "utf8"))))
    .flatMap((report) => {
      const { data: killed } = killedSchema.safeParse(report);
      return killed === undefined ? [] : [killed];
    });
};

/** The one there is: a second would be the same kill, logged twice. */
const onlyKilled = (world: Scenario): Killed => {
  const [first, ...more] = killedIn(world);
  if (first === undefined) throw new Error("no killed command is reported");
  expect(more, "reported more than once").toStrictEqual([]);
  return first;
};

Then(/^(?<many>no|one) killed command is reported$/u, (world: Scenario, many: ShownWords) => {
  expect(killedIn(world)).toHaveLength(many === "one" ? 1 : 0);
});

Then(
  /^(?<who>\S+)'s (?<command>.+) is reported as killed, once, found by (?<finder>\S+)'s (?<by>.+)$/u,
  (world: Scenario, who: Agent, command: CommandName, finder: Agent, by: CommandName) => {
    expect(onlyKilled(world)).toMatchObject({
      clanker: who,
      command,
      found: { clanker: finder, command: by },
    });
  },
);

const listed = (words: readonly Said[]) =>
  words.length === 0 ? "none" : words.toSorted().join(", ");

Then("the report says:", (world: Scenario, table: DataTable) => {
  const { locks, writing } = onlyKilled(world);
  const { settled } = writing ?? { settled: null };
  const said = {
    locks: listed(locks.map(({ lock }) => lock)),
    "was writing": listed([...new Set(writing?.rows.map(({ type }) => type))]),
    "had it": settled === null ? "not known yet" : listed(settled.had),
    "found out by": settled?.by ?? "nobody yet",
  };
  expect(said).toMatchObject(table.rowsHash());
});

Then(/^the report hasn't "(?<words>.+)" in it$/u, (world: Scenario, words: ShownWords) => {
  expect(JSON.stringify(onlyKilled(world))).not.toContain(words);
});
