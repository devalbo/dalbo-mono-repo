import type { UnknownError } from "@evolu/common";
import {
  counted,
  type Inferred,
  type ShownWords,
  shownWords,
  shownWordsSchema,
} from "dalbo-brands";
import { z } from "zod";

/**
 * What Evolu says went wrong, read (slice-033d, Design 3). It rejects with plain objects, no `Error` among them, with
 * SQLite's number somewhere under as `extendedCode`. dalbo's own errors keep it as `errcode`, as Node's SQLite does.
 */

const sqliteCodeSchema = counted("Evolu's SQLite result number", z.int().positive());
export type SqliteCode = Inferred<typeof sqliteCodeSchema>;

/** An error of Evolu's: its number, or what it was made from, by whichever name it has it; a body's under a close that failed after it too. */
const faultSchema = z.object({
  get extendedCode() {
    return sqliteCodeSchema.nullish().catch(null);
  },
  get cause() {
    return faultSchema.nullish().catch(null);
  },
  get defect() {
    return faultSchema.nullish().catch(null);
  },
  get error() {
    return faultSchema.nullish().catch(null);
  },
  get reason() {
    return faultSchema.nullish().catch(null);
  },
  get suppressed() {
    return faultSchema.nullish().catch(null);
  },
});
type Fault = Inferred<typeof faultSchema>;
/** What was thrown, before it's read. */
export type Thrown = z.input<typeof faultSchema> | UnknownError | Error;

const numberIn = (fault: Fault): SqliteCode | null => {
  const { extendedCode, cause, defect, error, reason, suppressed } = fault;
  const within = [suppressed, error, reason, defect, cause].flatMap((each) => each ?? []);
  return extendedCode ?? within.map((each) => numberIn(each)).find((each) => each !== null) ?? null;
};

/** A fault with nothing told of it. */
const NONE = faultSchema.parse({});

/** SQLite's number for what was thrown, or null where there's none. */
export const sqliteNumberOf = (thrown: Thrown): SqliteCode | null =>
  numberIn(faultSchema.catch(NONE).parse(thrown));

const wordsSchema = z.object({
  type: shownWordsSchema,
  error: z.object({ message: shownWordsSchema }).optional(),
});
/** Why, in Evolu's words: its type and, where it has one, its cause's message, not its stack. */
export const evoluWhy = (thrown: Thrown): ShownWords => {
  const { data } = wordsSchema.safeParse(thrown);
  if (data === undefined)
    return shownWords(thrown instanceof Error ? thrown.message : JSON.stringify(thrown));
  return data.error === undefined ? data.type : shownWords(`${data.type}: ${data.error.message}`);
};
