import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { folderPathSchema } from "#src/node/places.ts";
import { suiteStartingSchema } from "#src/sharedDalboFolder.contract.ts";
import { checkRunSchema } from "#src/sharedRecord.contract.ts";

/** What a real process of the cases is told to do (slice-031h2). */

const askedSchema = suiteStartingSchema.partial().default({});
const actSchema = z.discriminatedUnion("does", [
  z.strictObject({
    does: z.enum(["asks", "asks-twice"]),
    asked: askedSchema,
  }),
  z.strictObject({ does: z.literal("waits"), ms: z.int().positive() }),
  // The first act of a process, so that many open the package in the same moment.
  z.strictObject({ does: z.literal("opens-at"), at: z.int().positive() }),
  z.strictObject({ does: z.literal("holds"), many: z.int().positive() }),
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
export const actingSchema = z.strictObject({
  home: folderPathSchema,
  acts: z.array(actSchema).min(1),
  looksEveryMs: z.int().positive().nullable().default(null),
  /** The computer's, as it's to think: 14 unless it's beside a real suite, which counts its own. */
  cores: z.int().positive().default(14),
});
export const CHECKED = {
  folder: checkRunSchema.shape.folder.parse("/repo"),
  branch: null,
  commit: null,
  uncommitted: null,
};
