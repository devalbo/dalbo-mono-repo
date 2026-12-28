import { counted, type Inferred, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";

/** SQLite's own result number, whole and never its low byte: 1811 says a trigger refused it, where 19 says only that something did. Looked for in the error's cause too, since Drizzle puts its own round SQLite's. */
export const sqliteNumberSchema = counted("SQLite's result number", z.int().positive());

/**
 * What was wrong in a store, as its kind of store knows it (devalbo, 2026-12-28: "a message with info about the error (e.g. SQLite error number, but other store types might have issue
 * details, also)"). A store of a new kind adds its own here, and a `switch` over this has no `default`.
 */
export const storeProblemSchema = z.discriminatedUnion("is", [
  /** SQLite's, in its own store and in Evolu's, which is kept in one. */
  z.strictObject({ is: z.literal("sqlite"), number: sqliteNumberSchema }),
  /** The computer wouldn't: its own code, as `ENOSPC` for a full disk or `EACCES` for a file that can't be written. */
  z.strictObject({ is: z.literal("file"), code: shownWordsSchema }),
  /** The JSON store: a line of a log that's no fact. The log's path is from the store's root. */
  z.strictObject({
    is: z.literal("log-line"),
    log: shownWordsSchema,
    line: counted("a line of a log", z.int().positive()),
  }),
  /** The stores hold different facts: how many are in one and not in another. */
  z.strictObject({
    is: z.literal("differ"),
    facts: counted("facts that differ", z.int().positive()),
  }),
  /** None of these: the error's name. */
  z.strictObject({ is: z.literal("other"), name: shownWordsSchema }),
]);
export type StoreProblem = Inferred<typeof storeProblemSchema>;
