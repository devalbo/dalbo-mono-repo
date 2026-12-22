import { object } from "@optique/core";
import { cliWordSchema, usageSchema } from "../../../src/cli/words.ts";
import { factId } from "../../../src/facts/factId.ts";
import {
  blobSchema,
  commandNameSchema,
  dalboVersionSchema,
  machineNameSchema,
} from "../../../src/facts/kinds/brands.ts";
import { type Agent, agentSchema } from "../../../src/facts/sliceSchema.ts";
import { repoIdSchema } from "../../../src/facts/storeWhere.ts";
import { commandRow, type Ending } from "../../../src/recording/row.ts";
import type { RanStored } from "../../../src/recording/usage/usage.ts";

/** Runs' rows for the tests of `usage`, made as dalbo makes them. */

export const DEVALBO = agentSchema.parse("devalbo");
const REPO = repoIdSchema.parse("0123456789ab");
const CONDITIONS = {
  dalboVersion: dalboVersionSchema.parse("0".repeat(40)),
  catalogBlob: blobSchema.parse("0".repeat(64)),
  machineName: machineNameSchema.parse("unnamed"),
};
export const DONE: Ending = { outcome: "done", refusalCode: null };

/** A run's row as `commandRow` makes it, `ms` long, started `day` of December 2026. */
export const factOf = (name: string | null, ending: Ending, ms: number, day = 14) => {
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
  );
};

/** The row as a store lists it: its id worked out as a write gives it. */
export const stored = async (
  name: string | null,
  ending: Ending,
  ms: number,
  { day = 14, by = DEVALBO }: { readonly day?: number; readonly by?: Agent } = {},
): Promise<RanStored> => {
  const { type, ...fields } = factOf(name, ending, ms, day);
  return { ...fields, id: await factId({ type, ...fields }, by), author: by };
};
