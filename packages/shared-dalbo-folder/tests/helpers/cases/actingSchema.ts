import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { workersSchema } from "#src/machine.contract.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { suiteStartingSchema } from "#src/sharedDalboFolder.contract.ts";
import { checkRunIdSchema, checkRunSchema } from "#src/sharedRecord.contract.ts";

/** What a real process of the cases is told to do (slice-031h2). */

/** How long, or when by the clock. */
const msSchema = counted("milliseconds, one or more", z.int().positive());
const manySchema = counted("so many, one or more", z.int().positive());

const askedSchema = suiteStartingSchema.partial().default({});
const actSchema = z.discriminatedUnion("does", [
  z.strictObject({
    does: z.enum(["asks", "asks-twice"]),
    asked: askedSchema,
  }),
  z.strictObject({ does: z.literal("waits"), ms: msSchema }),
  // The first act of a process, so that many open the package in the same moment.
  z.strictObject({ does: z.literal("opens-at"), at: msSchema }),
  z.strictObject({ does: z.literal("holds"), many: manySchema }),
  z.strictObject({
    does: z.enum([
      "runs",
      "stops-inside-next",
      "every-method",
      "collects",
      "spins",
      "looks-on",
      "changes-on",
      "stays",
    ]),
  }),
]);
export type Act = Inferred<typeof actSchema>;
/** What an act gave: how many workers, each one's where it asked twice, or a run's id; and that it began. */
export const hadSchema = z.union([
  workersSchema,
  z.array(workersSchema),
  checkRunIdSchema,
  z.literal("begins"),
  z.null(),
]);
export type Had = Inferred<typeof hadSchema>;
export const actingSchema = z.strictObject({
  home: folderPathSchema,
  acts: z.array(actSchema).min(1),
  looksEveryMs: msSchema.nullable().default(null),
  /** The computer's, as it's to think: 14 unless it's beside a real suite, which counts its own. */
  cores: manySchema.default(14),
});
export const CHECKED = {
  folder: checkRunSchema.shape.folder.parse("/repo"),
  branch: null,
  commit: null,
  uncommitted: null,
};
