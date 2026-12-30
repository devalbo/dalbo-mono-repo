import { object } from "@optique/core";
import type { z } from "zod";
import { cliWordSchema, usageSchema } from "#src/cli/words.ts";
import {
  factId,
  blobSchema,
  commandNameSchema,
  dalboVersionSchema,
  type durationMsSchema,
  machineNameSchema,
  type Agent,
  agentSchema,
  repoIdSchema,
} from "dalbo-facts";
import { commandRow, type Ending } from "#src/recording/row.ts";
import type { RanStored } from "#src/recording/usage/usage.ts";

/** Runs' rows for the tests of `usage`, made as dalbo makes them. */

export const DEVALBO = agentSchema.parse("devalbo");
const REPO = repoIdSchema.parse("0123456789ab");
const CONDITIONS = {
  dalboVersion: dalboVersionSchema.parse("0".repeat(40)),
  catalogBlob: blobSchema.parse("0".repeat(64)),
  machineName: machineNameSchema.parse("unnamed"),
};
export const DONE: Ending = { outcome: "done", refusalCode: null };

/** A command's name as a test writes it, or null for words that name none; how long it took; and a day of the month. */
type Name = z.input<typeof commandNameSchema> | null;
type Took = z.input<typeof durationMsSchema>;
type Day = NonNullable<Parameters<DateConstructor["UTC"]>[2]>;

/** A run's row as `commandRow` makes it, `ms` long, started `day` of December 2026. */
export const factOf = (name: Name, ending: Ending, ms: Took, day: Day) => {
  const startedAt = Date.UTC(2026, 11, day, 10);
  const words = (name ?? "frob").split(" ").map((word) => cliWordSchema.parse(word));
  return commandRow(
    {
      name: name === null ? null : commandNameSchema.parse(name),
      options: name === null ? null : object({}),
      read: name !== null,
      words,
      usage: usageSchema.parse("usage"),
      why: null,
      program: "dalbo",
      inRun: null,
    },
    ending,
    { startedAt, at: startedAt + ms },
    REPO,
    CONDITIONS,
    null,
  );
};

/** The row as a store lists it: its id worked out as a write gives it. */
export const stored = async (
  name: Name,
  ending: Ending,
  ms: Took,
  { day = 14, by = DEVALBO }: { readonly day?: Day; readonly by?: Agent } = {},
): Promise<RanStored> => {
  const { type, ...fields } = factOf(name, ending, ms, day);
  const id = await factId({ type, ...fields }, by);
  return { ...fields, id, author: by };
};
