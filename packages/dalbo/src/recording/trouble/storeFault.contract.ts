import { counted, type Inferred, shownWordsSchema } from "dalbo-brands";
import { agentSchema, factTypeNameSchema, heldStoreSchema } from "dalbo-facts";
import { z } from "zod";

/** slice-033d2: what a report says more of a store's fault, where it was and what came of the write (cl-vk7/748#1, #2). By cl-albo1, 2026-12-28. In `packages/dalbo/src/recording/trouble/`. */

/** A file by its place in the store's folder: not a path of the computer's, nor one that goes up, nor an author's Evolu file, which has their id in its name and is a `database` here. */
export const inStoreSchema = shownWordsSchema.refine(
  (file) =>
    !/^(?:[\\/~]|[A-Za-z]:)/u.test(file) &&
    !file.split(/[\\/]/u).includes("..") &&
    !/dalbo-db-[^\\/]+-[\w-]{22}\.db/u.test(file),
  { error: "a file is said by its place in the store's folder, with no Evolu id in it" },
);

/**
 * Whose database it was, or which file: never a path of this computer's, which has a home folder in it, nor the id in the name of an author's Evolu file. `making` is an author's that isn't there yet. A `file` is by its
 * place in the store's own folder.
 */
export const whereSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("database"), of: agentSchema.nullable(), making: z.boolean() }),
  /** The secret an Evolu database is locked by, never to be moved: the author's, or everybody's, the group's, where `of` is null. */
  z.strictObject({ is: z.literal("secret"), of: agentSchema.nullable() }),
  /** Evolu's folder, which couldn't be listed. */
  z.strictObject({ is: z.literal("evolu-folder") }),
  z.strictObject({ is: z.literal("file"), file: inStoreSchema }),
]);
export type Where = Inferred<typeof whereSchema>;

/** Whether a store has what was being written. `perhaps`: its undo failed, so it can't be told till it's next opened. */
export const keptInSchema = z.enum(["kept", "not-kept", "perhaps"]);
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
