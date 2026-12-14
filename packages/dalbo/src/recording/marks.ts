import type { Parser } from "@optique/core";
import type { Usage, UsageTerm } from "@optique/core/usage";

/**
 * What may be kept of an option or argument's value (slice-013a, Design 3, 10, 25): `safe`, kept as
 * given; `withheld`, kept as `<withheld>`, never its value.
 */
export type Mark = "safe" | "withheld";

/**
 * Each option by its name (`--relay`), each argument by its metavar (`SLICE`), with its mark: one
 * table for every command, since a name means the same wherever it's taken.
 */
const MARKS = new Map<string, Mark>();

/** Why an option or argument marked twice, safe in one place and withheld in another, is refused. */
export const conflictWords = (word: string): string =>
  `${word} is marked both safe and withheld: mark it the same wherever it's taken`;

/**
 * Why an argument can't be withheld: only an option's value is put as `<withheld>` in what's kept
 * (`withheldIn`), so a withheld argument would be kept as given. None is, yet.
 */
export const positionalWords = (word: string): string =>
  `${word} is an argument, and only an option's value is withheld: take it as an option`;

/** A command declared with an option or argument not marked (Design 3): thrown at load. */
export class OptionUnmarked extends Error {
  constructor(command: string, words: readonly string[]) {
    super(
      `${command} takes ${words.join(", ")}, not marked safe or withheld: mark each where it's declared`,
    );
  }
}

/** The options' names and arguments' metavars a usage takes, every branch of it. */
export const wordsOf = (usage: Usage): readonly string[] =>
  usage.flatMap((term) => termWords(term));

const termWords = (term: UsageTerm): readonly string[] => {
  if (term.type === "argument") return [term.metavar];
  if (term.type === "option") return term.names;
  if (term.type === "optional" || term.type === "multiple" || term.type === "sequence") {
    return wordsOf(term.terms);
  }
  if (term.type === "exclusive") return term.terms.flatMap((each) => wordsOf(each));
  return [];
};

const marking =
  (mark: Mark) =>
  <P extends Parser>(parser: P): P => {
    for (const word of wordsOf(parser.usage)) {
      if (mark === "withheld" && !word.startsWith("--")) throw new Error(positionalWords(word));
      const had = MARKS.get(word);
      if (had !== undefined && had !== mark) throw new Error(conflictWords(word));
      MARKS.set(word, mark);
    }
    return parser;
  };

/** An option or argument whose value is kept as given. */
export const safe = marking("safe");

/** An option or argument whose value is never kept: `<withheld>` in its place (`--relay`). */
export const withheld = marking("withheld");

/** The mark of an option or argument, by its name or metavar; null when it has none. */
export const markOf = (word: string): Mark | null => MARKS.get(word) ?? null;

/** Throws `OptionUnmarked` when `parser` takes a word with no mark (Design 3). */
export const checkMarked = (command: string, parser: Parser): void => {
  const unmarked = [...new Set(wordsOf(parser.usage))].filter((word) => !MARKS.has(word));
  if (unmarked.length > 0) throw new OptionUnmarked(command, unmarked);
};
