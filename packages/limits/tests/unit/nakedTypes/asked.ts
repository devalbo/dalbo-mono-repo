import {
  type HeldFile,
  heldFileSchema,
  type ListText,
  listTextSchema,
  type NakedList,
  type NakedType,
  nakedTypeSchema,
} from "#src/nakedTypes/naked.contract.ts";
import { nakedListIn } from "#src/nakedTypes/list.ts";
import { APPROVAL } from "#tests/helpers/approval.ts";
import type { Count, Words } from "#tests/helpers/written.ts";

/** What NAKED-02 to 04 give the check: files, findings and lists, in few words (slice-038). */

export const held = (...files: readonly Words[]): readonly HeldFile[] =>
  files.map((file) => heldFileSchema.parse({ file, text: "" }));

/** `many` naked strings in a file, a line each from line 1, at column 5. */
export const naked = (file: Words, many: Count): readonly NakedType[] =>
  Array.from({ length: many }, (_, at) =>
    nakedTypeSchema.parse({ file, line: at + 1, column: 5, word: "string" }),
  );

type Row = readonly [file: Words, naked: Count];
type Why = readonly [file: Words, why: Words];

/** The list's text, a row a file. */
export const listText = (files: readonly Row[], forGood: readonly Why[] = []): ListText =>
  listTextSchema.parse(
    JSON.stringify({
      approvedBy: [APPROVAL],
      rows: files.map(([file, most]) => ({ file, most })),
      forGood: forGood.map(([file, why]) => ({ file, why, approvedBy: APPROVAL })),
    }),
  );

export const listOf = (files: readonly Row[], forGood: readonly Why[] = []): NakedList =>
  nakedListIn(listText(files, forGood));
