import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";

/**
 * The features' words (docs/dalbo/features/): a command as a scenario writes it, read without a
 * shell, and what a scenario says comes back, matched against what did.
 */

/** A command as a scenario writes it, whole: `NO_COLOR=1 pnpm dalbo slices`. */
export const commandSchema = defaultBranded("FeatureCommand", z.string().min(1)).schema();
export type FeatureCommand = Inferred<typeof commandSchema>;

/** One word of a command, its quotes taken off. */
const wordSchema = defaultBranded("FeatureWord", z.string()).schema();
export type FeatureWord = Inferred<typeof wordSchema>;

/** One line of what's shown, or of what a scenario says is. */
const lineSchema = defaultBranded("FeatureLine", z.string()).schema();
type FeatureLine = Inferred<typeof lineSchema>;

/** A scenario's command, read: the variables set for it, and dalbo's words. */
export interface DalboCommand {
  readonly vars: Readonly<Record<FeatureWord, FeatureWord>>;
  readonly args: readonly FeatureWord[];
}

/** What a shell would do more with than split: a pipe, a file, an expansion, a second command. */
const SHELL = /[|&;<>$`\\*?]/u;
const WORD = /(?:[^\s"']|"[^"]*"|'[^']*')+/gu;
const ASSIGNMENT = /^(?<name>[A-Z_]+)=(?<value>.*)$/u;

/** A word's quotes taken off. */
const unquoted = (word: FeatureWord): FeatureWord =>
  wordSchema.parse(
    word.replaceAll(/"(?<double>[^"]*)"|'(?<single>[^']*)'/gu, (quoted) => quoted.slice(1, -1)),
  );

/** Whether a word holds what only a shell does, outside its quotes. */
const needsShell = (command: FeatureCommand): boolean =>
  SHELL.test(command.replaceAll(/"[^"]*"|'[^']*'/gu, ""));

/**
 * `NAME=value … pnpm dalbo <args>`, read; anything else throws, git above all: a scenario that
 * needs git has a stand-in by a `Given`, and what's done in it by git is a step's to do.
 */
export const readCommand = (command: FeatureCommand): DalboCommand => {
  const words = (command.match(WORD) ?? []).map((word) => wordSchema.parse(word));
  const at = words.findIndex((word) => !ASSIGNMENT.test(word));
  if (needsShell(command) || words[at] !== "pnpm" || words[at + 1] !== "dalbo") {
    throw new Error(`a scenario here runs only pnpm dalbo, with no shell: ${command}`);
  }
  const vars = Object.fromEntries(
    words.slice(0, at).map((word) => {
      const split = word.indexOf("=");
      return [word.slice(0, split), unquoted(wordSchema.parse(word.slice(split + 1)))];
    }),
  );
  return { vars, args: words.slice(at + 2).map((word) => unquoted(word)) };
};

const linesOf = (text: ShownWords): readonly FeatureLine[] =>
  text.split("\n").map((line) => lineSchema.parse(line));

/** Characters a pattern reads as more than themselves. */
const SPECIAL = /[\\^$.*+?()[\]{}|/]/gu;

/** A line as a pattern: `…` is one character or more of the line, the rest is itself. */
const patternOf = (line: FeatureLine): RegExp =>
  new RegExp(`^${line.replaceAll(SPECIAL, String.raw`\$&`).replaceAll("…", ".+")}$`, "u");

/**
 * What a scenario says is shown, with each line that matches what was replaced by it, so the two
 * are equal where every line matches, and their difference is the lines that don't. `…` matches
 * one character or more within its line, never a line's end and never nothing.
 */
export const asShown = (said: ShownWords, shown: ShownWords): ShownWords => {
  const lines = linesOf(shown);
  const matched = linesOf(said).map((line, index) => {
    const actual = lines[index];
    return actual !== undefined && patternOf(line).test(actual) ? actual : line;
  });
  return shownWords(matched.join("\n"));
};
