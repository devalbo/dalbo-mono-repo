import { counted, type ShownWords, shownWords, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import type { Places } from "#src/node/places.ts";
import type { WasWrong } from "#src/reset/reset.contract.ts";
import { SHARED_RECORD } from "#src/sharedRecord.contract.ts";

/** What's wrong with a record that `pnpm workers:reset` puts right, and nothing else that can go wrong with it (slice-031h6, Design 9). */

type Broken = Exclude<WasWrong, { readonly is: "nothing-found" }>;
type At = Pick<Places, "record">;

/** A row that its table's schema refuses, as `rows.ts` throws it. */
const ROW = z.object({ message: shownWordsSchema, cause: z.instanceof(z.ZodError) });
/** SQLite's own numbers: 1, with these words, for a table or a column that isn't there, or a header with a schema format it hasn't; 11 for torn pages; 26 for a file that isn't its. */
const NOT_THERE = z.object({
  errcode: z.literal(1),
  message: shownWordsSchema.regex(/^(?:no such (?:table|column)|unsupported file format)/u),
});
const NOT_SQLITE = z.object({
  errcode: counted("SQLite's number for what's wrong", z.int()).refine((code) =>
    [11, 26].includes(code % 256),
  ),
  message: shownWordsSchema,
});

/** On one line, and the record by its name alone. */
const inShort = (said: ShownWords, { record }: At) =>
  shownWords(
    said
      .replaceAll(record, SHARED_RECORD)
      .replaceAll(/\s*\n\s*/gu, " ")
      .replaceAll("✖ ", ""),
  );

const brokenBy = (error: Error, at: At): Broken | null => {
  const row = ROW.safeParse(error);
  if (row.success) return { is: "not-readable", said: inShort(row.data.message, at) };
  const notThere = NOT_THERE.safeParse(error);
  if (notThere.success)
    return {
      is: "not-readable",
      said: shownWords(`${SHARED_RECORD} can't be read: ${notThere.data.message}`),
    };
  const notSqlite = NOT_SQLITE.safeParse(error);
  return notSqlite.success ? { is: "not-sqlite", said: notSqlite.data.message } : null;
};

/** What `work` gives; where the record is what's broken, what `instead` gives of that. Anything else is thrown as it was. */
export const whereBroken = <Answer>(
  at: At,
  work: () => Answer,
  instead: (broken: Broken, thrown: Error) => Answer | Error,
): Answer => {
  try {
    return work();
  } catch (error) {
    const thrown = z.instanceof(Error).parse(error);
    const broken = brokenBy(thrown, at);
    const given = broken === null ? thrown : instead(broken, thrown);
    if (given instanceof Error) throw given;
    return given;
  }
};

/**
 * `work` on the record, for a suite: where the record itself is what's broken, it says that no suite starts for anyone, and what puts it
 * right, so nobody looks for the fault in their own branch.
 */
export const orNamesReset = <Answer>(at: At, work: () => Answer): Answer =>
  whereBroken(at, work, (broken, cause) => {
    const why =
      broken.is === "not-sqlite"
        ? `${at.record} isn't whole: ${broken.said}`
        : broken.said.replace(SHARED_RECORD, at.record);
    return new Error(
      `${why}; this record is every project's on this computer, so no suite starts for anyone: \`pnpm workers:reset\` puts it right, once nothing is running`,
      { cause },
    );
  });
