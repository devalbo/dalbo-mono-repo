import type { shownWords } from "dalbo-brands";
import { type BranchName, branchNameSchema, type FilePath, filePathSchema } from "dalbo-facts";

/** What the scenarios of version control say, and what each is (slice-066, Design 12). */

/** A word of a step, or of a cell, as it's written. */
export type StepWord = Parameters<typeof shownWords>[0];
/** The rows under a step, each by its columns' names. */
export interface Table {
  readonly hashes: () => readonly Readonly<Record<StepWord, StepWord>>[];
}
/** The text under a step. */
export interface Under {
  readonly toString: () => StepWord;
}

/** Everything in quotes: `"a.txt" and "b.txt"`. */
export const quoted = (words: StepWord): readonly StepWord[] =>
  [...words.matchAll(/"(?<one>[^"]+)"/gu)].map(({ groups }) => groups?.["one"] ?? "");
/** The first of them. */
export const quotedIn = (words: StepWord): StepWord => {
  const [first] = quoted(words);
  if (first === undefined) throw new Error(`nothing is in quotes: ${words}`);
  return first;
};
export const pathOf = (words: StepWord): FilePath => filePathSchema.parse(words);
export const branchOf = (words: StepWord): BranchName => branchNameSchema.parse(words);

/** A column of a table, top to bottom. */
export const columnOf = (table: Table, column: StepWord): readonly StepWord[] =>
  table.hashes().map((row) => cellOf(row, column));
export const cellOf = (row: Readonly<Record<StepWord, StepWord>>, column: StepWord): StepWord => {
  const cell = row[column];
  if (cell === undefined) throw new Error(`no column is called ${column}`);
  return cell;
};
/** What a phrase of a table is, by the exact words of it: one that isn't in the list fails, so the words and what's done can't part. */
export const meant = <T>(meanings: ReadonlyMap<StepWord, T>, words: StepWord): T => {
  const found = meanings.get(words);
  if (found === undefined) throw new Error(`no step knows what this is: ${words}`);
  return found;
};
export const yesOrNo = (is: ReturnType<typeof Boolean>): StepWord => (is ? "yes" : "no");
