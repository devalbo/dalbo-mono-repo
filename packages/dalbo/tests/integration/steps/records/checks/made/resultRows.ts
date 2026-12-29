import { z } from "zod";
import { checkResultSchema, stageNamedSchema } from "#src/commands/check/dalboCheck.contract.ts";
import { manySchema } from "#tests/integration/steps/reading.ts";

/** A time in a table, in ms; `-` for none. */
const msSchema = z.union([z.literal("-").transform(() => null), manySchema]);
/** A result as a table has it, and as the log has it. */
const rowSchema = z
  .object({
    stage: stageNamedSchema,
    ...checkResultSchema.pick({ check: true, place: true, how: true }).shape,
    took: msSchema,
    waited: msSchema,
  })
  .transform(({ took, waited, ...row }) => ({ ...row, tookMs: took, waitedMs: waited }));
export const resultRowsSchema = z.array(rowSchema);
