import {
  type HeldFile,
  heldFileSchema,
  listTextSchema,
  type NakedType,
  nakedTypeSchema,
} from "../../../src/nakedTypes/naked.contract.ts";
import { nakedListIn } from "../../../src/nakedTypes/list.ts";

/** What NAKED-02 to 04 give the check: files, findings and lists, in few words (slice-038). */

export const held = (...files: readonly string[]): readonly HeldFile[] =>
  files.map((file) => heldFileSchema.parse({ file, text: "" }));

/** `many` naked strings in a file, a line each from line 1, at column 5. */
export const naked = (file: string, many: number): readonly NakedType[] =>
  Array.from({ length: many }, (_, at) =>
    nakedTypeSchema.parse({ file, line: at + 1, column: 5, word: "string" }),
  );

type Row = readonly [file: string, naked: number];
type Why = readonly [file: string, why: string];

const lines = (rows: readonly (readonly [string, unknown])[]): string =>
  rows.map(([key, value]) => `    ${JSON.stringify(key)}: ${JSON.stringify(value)}`).join(",\n");

/** The list's text, a line a file: written out, since a path twice is lost where JSON is made from an object. */
export const listText = (files: readonly Row[], forGood: readonly Why[] = []) => {
  return listTextSchema.parse(`{
  "approval": "devalbo, for the tests",
  "files": {
${lines(files)}
  },
  "forGood": {
${lines(forGood)}
  }
}
`);
};

export const listOf = (files: readonly Row[], forGood: readonly Why[] = []) =>
  nakedListIn(listText(files, forGood));
