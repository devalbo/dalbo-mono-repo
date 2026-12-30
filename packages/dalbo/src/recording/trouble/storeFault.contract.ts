import { counted, type Inferred } from "dalbo-brands";
import { factTypeNameSchema, heldStoreSchema } from "dalbo-facts";
import { keptInSchema } from "dalbo-store-interface";
import { z } from "zod";

/** slice-033d2: what a report says more of a store's fault, where it was and what came of the write (cl-vk7/748#1, #2). By cl-albo1, 2026-12-28. In `packages/dalbo/src/recording/trouble/`. */

const manySchema = counted("rows", z.int().positive());
/**
 * What the command was writing when a store failed, by kind and how many, and **whether each store it writes to has them.** An earlier run's row that goes with this one's is among them, and `row` says which was refused.
 * `rows` is all of them, over every store, and a store's `lacked` how many of those it was to be given: all, but in `facts copy`, where one may lack 1 and another 8 (cl-vk7/812).
 * Without this a careful reader took a write that failed for one that was kept (cl-ops1/1140, report 15).
 */
export const writingSchema = z
  .strictObject({
    rows: z.array(z.strictObject({ type: factTypeNameSchema, many: manySchema })).min(1),
    stores: z
      .array(z.strictObject({ store: heldStoreSchema, lacked: manySchema, has: keptInSchema }))
      .min(1)
      .refine((all) => new Set(all.map(({ store }) => store)).size === all.length, {
        error: "a store is there twice",
      }),
  })
  .refine(
    ({ rows, stores }) => {
      const all = rows.reduce((sum, { many }) => sum + many, 0);
      return stores.every(({ lacked }) => lacked <= all);
    },
    { error: "a store lacked more rows than there were" },
  );
export type Writing = Inferred<typeof writingSchema>;
