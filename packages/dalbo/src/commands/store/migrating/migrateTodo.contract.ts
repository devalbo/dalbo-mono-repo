import type { Inferred } from "dalbo-brands";
import {
  type ListFound,
  listDiffersSchema,
  type Migration,
  migrationNameSchema,
  migrationSchema,
} from "dalbo-store-interface";
import { z } from "zod";

/** slice-062: what `facts migrate` does with SQLite's store, from its own list and the config. It's `dalbo`'s and no store's. */

/** What `facts migrate` does with SQLite's store, by its list and its config's version. */
export const migrateTodoSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("nothing") }),
  /**
   * Backed up; the migrations in `missing` added, none where a stopped run added them all; the old rows rewritten; then the config. `rowsFrom` is
   * where the old rows are read: `the-file`; or, for a file that's past its config, which a stopped run left, the newest whole backup whose own
   * file has that version, since the file may have lost them. Nobody can have written to it since: an older dalbo is refused by its list, a newer one by its config.
   */
  z.strictObject({
    is: z.literal("bring-up"),
    /** The file's own version, written in the config before the backup, where the file is behind its config: an old one put back. Else null. */
    configFirst: migrationSchema.nullable(),
    missing: z.array(migrationNameSchema).readonly(),
    rowsFrom: z.union([z.literal("the-file"), z.strictObject({ backupAt: migrationSchema })]),
  }),
  z.strictObject({ is: z.literal("refused"), differs: listDiffersSchema }),
  /** The config's version isn't one of this dalbo's: `STORE_DIVERGED`, before the file is asked. */
  z.strictObject({ is: z.literal("config-unknown"), version: migrationNameSchema }),
]);
export type MigrateTodo = Inferred<typeof migrateTodoSchema>;
/** `config` is what the config says of SQLite's store. A file at this dalbo's version, its config too, is `nothing`. */
export type MigrateTodoOf = (
  found: ListFound,
  config: Migration,
  own: readonly Migration[],
) => MigrateTodo;
