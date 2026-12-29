import {
  type FiledRow,
  filedRowsIn,
  type FiledText,
  filedTextSchema,
} from "#src/reading/filedList.ts";
import { LIST_FILE } from "#src/startsGit/check.ts";
import { type GitUse, gitUseSchema, PUTS_TOGETHER } from "#src/startsGit/startsGit.contract.ts";
import { APPROVAL } from "#tests/helpers/approval.ts";
import type { Count, Words } from "#tests/helpers/written.ts";

/** What starts-git's judging is given: finds and lists, in few words (slice-066). */

/** `many` finds in a file, a line each from line 1, at column 5. */
export const uses = (file: Words, many: Count, is: GitUse["is"]): readonly GitUse[] =>
  Array.from({ length: many }, (_, at) =>
    gitUseSchema.parse({ file, line: at + 1, column: 5, is }),
  );

/** The files that put the two together, each taking git's package once, as they have to. */
export const together = (): readonly GitUse[] =>
  PUTS_TOGETHER.flatMap((file) => uses(file, 1, "package"));

type Row = readonly [file: Words, most: Count];

export const listText = (rows: readonly Row[], forGood: readonly Words[]): FiledText =>
  filedTextSchema.parse(
    JSON.stringify({
      approvedBy: [APPROVAL],
      rows: rows.map(([file, most]) => ({ file, most })),
      forGood: forGood.map((file) => ({ file, why: "a test's", approvedBy: APPROVAL })),
    }),
  );
export const listOf = (...rows: readonly Row[]): readonly FiledRow[] =>
  filedRowsIn(LIST_FILE, listText(rows, []));
