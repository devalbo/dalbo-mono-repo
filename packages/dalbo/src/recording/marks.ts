import { type Parser, parseSync } from "@optique/core";
import type { Usage, UsageTerm } from "@optique/core/usage";
import { defaultBranded, type Inferred, shownWords, type ShownWords } from "dalbo-brands";
import { z } from "zod";
import { type CommandName, type MeasureValue, measureValueSchema } from "dalbo-facts";
import { type CliWord, cliWordSchema } from "../cli/words.ts";
import type { SecretKind } from "../secrets/shapes.ts";

/**
 * What may be kept of an option or argument's value (slice-013a, Design 3, 10, 25): `safe`, kept as
 * given; `withheld`, its value never kept: the words for its kind of secret in its place (slice-012a,
 * Design 1), `<withheld>` in rows written before.
 */
export type Mark = "safe" | "withheld";

/** An option's name (`--relay`) or an argument's metavar (`SLICE`), as a usage gives it. */
export const termWordSchema = defaultBranded("TermWord", z.string().min(1)).schema();
export type TermWord = Inferred<typeof termWordSchema>;

/**
 * Each option by its name (`--relay`), each argument by its metavar (`SLICE`), with its mark: one
 * table for every command, since a name means the same wherever it's taken.
 */
const MARKS = new Map<TermWord, Mark>();

/** Each withheld option's kind of secret, by its name: what's put in its value's place. */
const KINDS = new Map<TermWord, SecretKind>();

/** Why an option or argument marked twice, safe in one place and withheld in another, is refused. */
export const conflictWords = (word: TermWord): ShownWords =>
  shownWords(`${word} is marked both safe and withheld: mark it the same wherever it's taken`);

/**
 * Why an argument can't be withheld: only an option's value is put in its kind's words in what's
 * kept (`scrubWords`, slice-012a), so a withheld argument would be kept as given. None is, yet.
 */
export const positionalWords = (word: TermWord): ShownWords =>
  shownWords(
    `${word} is an argument, and only an option's value is withheld: take it as an option`,
  );

/** A command declared with an option or argument not marked (Design 3): thrown at load. */
export class OptionUnmarked extends Error {
  constructor(command: CommandName, words: readonly TermWord[]) {
    super(
      `${command} takes ${words.join(", ")}, not marked safe or withheld: mark each where it's declared`,
    );
  }
}

/** An option or an argument, as a usage gives it: the terms a mark is for. */
export type UsageLeaf = Extract<UsageTerm, { readonly type: "argument" | "option" }>;

/** Why a usage with a term the marks don't know is refused: what it takes couldn't be kept or withheld. */
export const termUnknownWords = (kind: ShownWords): ShownWords =>
  shownWords(
    `a usage term dalbo doesn't mark: ${kind}; mark what it takes before a command takes it`,
  );

/**
 * Each option and argument a usage takes, every branch of it, in the order declared (slice-012b,
 * Design 2): the one walk the marks and the reader share. A command, a literal and an ellipsis
 * take no value; a passthrough, and any kind to come, throws, so it's marked before it's taken.
 */
export const leavesOf = (usage: Usage): readonly UsageLeaf[] =>
  usage.flatMap((term) => leavesIn(term));

const leavesIn = (term: UsageTerm): readonly UsageLeaf[] => {
  switch (term.type) {
    case "argument":
    case "option":
      return [term];
    case "optional":
    case "multiple":
    case "sequence":
      return leavesOf(term.terms);
    case "exclusive":
      return term.terms.flatMap((each) => leavesOf(each));
    case "command":
    case "literal":
    case "ellipsis":
      return [];
    case "passthrough":
      throw new Error(termUnknownWords(shownWords(term.type)));
    default:
      return kindToCome(term);
  }
};

/** A kind Optique adds later: refused by the typecheck here, and at load where it's taken. */
const kindToCome = (term: never): never => {
  throw new Error(termUnknownWords(shownWords(JSON.stringify(term))));
};

/** The options' names and arguments' metavars a usage takes, every branch of it. */
export const wordsOf = (usage: Usage): readonly TermWord[] =>
  leavesOf(usage).flatMap((leaf) =>
    leaf.type === "argument"
      ? [termWordSchema.parse(leaf.metavar)]
      : leaf.names.map((name) => termWordSchema.parse(name)),
  );

/** Each safe option's parser, by its name: what its value is read with, so a value not read is judged by it (A5). */
const READ_WITH = new Map<TermWord, Parser[]>();

const marking =
  (mark: Mark) =>
  <P extends Parser>(parser: P): P => {
    for (const word of wordsOf(parser.usage)) {
      if (mark === "safe" && word.startsWith("-"))
        READ_WITH.set(word, [...(READ_WITH.get(word) ?? []), parser]);
      if (mark === "withheld" && !word.startsWith("--")) throw new Error(positionalWords(word));
      const had = MARKS.get(word);
      if (had !== undefined && had !== mark) throw new Error(conflictWords(word));
      MARKS.set(word, mark);
    }
    return parser;
  };

/** An option or argument whose value is kept as given. */
export const safe = marking("safe");

/**
 * An option whose value is never kept, and its kind of secret, the words put in its place
 * (`--relay`, "a relay address"; slice-012a, Design 1, chosen 1).
 */
export const withheld =
  (kind: SecretKind) =>
  <P extends Parser>(parser: P): P => {
    marking("withheld")(parser);
    for (const word of wordsOf(parser.usage)) KINDS.set(word, kind);
    return parser;
  };

/** A withheld option's kind of secret, by its name; null for one not withheld. */
export const kindOf = (word: TermWord): SecretKind | null => KINDS.get(word) ?? null;

/** The mark of an option or argument, by its name or metavar; null when it has none. */
export const markOf = (word: TermWord): Mark | null => MARKS.get(word) ?? null;

/** Each command dalbo has, by its name, with its options (slice-012a, chosen 3). */
const NAMED = new Map<CommandName, Parser>();

/** A command known by name, as it's declared: so a line kept is judged as its command's. */
export const knownCommand = (name: CommandName, options: Parser): void => {
  NAMED.set(name, options);
};

/** The command a line's first words name, the longest name that fits; null when none does. */
export const commandIn = (
  words: readonly CliWord[],
): {
  readonly named: MeasureValue;
  readonly options: Usage;
  readonly parser: Parser;
} | null => {
  const fits = [...NAMED]
    .map(([name, parser]) => ({ named: name.split(" "), parser }))
    .filter(({ named }) => named.every((word, at) => words[at] === word))
    .toSorted((one, other) => other.named.length - one.named.length);
  const [longest] = fits;
  return longest === undefined
    ? null
    : {
        named: measureValueSchema.parse(longest.named.length),
        options: longest.parser.usage,
        parser: longest.parser,
      };
};

/** Text only a free-text brand takes: an option whose parser takes it keeps no value not read (A5). */
const FREE_TEXT = cliWordSchema.parse("free text, any of it: ws://u:p@h:9/ AKIA");

const takes = (parser: Parser, option: TermWord, value: CliWord): boolean =>
  parseSync(parser, [option, value]).success;

/**
 * Whether a value in a command dalbo couldn't read is kept (slice-012a, A5): only when the option is
 * marked safe and its own parser, its brand, takes it, and that brand isn't free text. Its limit: a
 * secret that fits a brand, a lowercase password that's an agent's name, is kept.
 */
export const keptAsItsBrand = (option: TermWord, value: CliWord): boolean =>
  (READ_WITH.get(option) ?? []).some(
    (parser) => takes(parser, option, value) && !takes(parser, option, FREE_TEXT),
  );

/** Throws `OptionUnmarked` when `parser` takes a word with no mark (Design 3). */
export const checkMarked = (command: CommandName, parser: Parser): void => {
  const unmarked = [...new Set(wordsOf(parser.usage))].filter((word) => !MARKS.has(word));
  if (unmarked.length > 0) throw new OptionUnmarked(command, unmarked);
};
