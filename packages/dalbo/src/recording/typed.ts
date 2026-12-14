import type { Parser } from "@optique/core";
import type { Usage, UsageTerm } from "@optique/core/usage";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type CliWord, cliWordSchema } from "../cli/words.ts";
import type { CommandName } from "../facts/kinds/brands.ts";
import { markOf, type TermWord, termWordSchema, wordsOf } from "./marks.ts";

/** A whole command line, as a row keeps it: `dalbo` and its words, each quoted as it needs. */
export const commandLineSchema = defaultBranded("CommandLine", z.string()).schema();
export type CommandLine = Inferred<typeof commandLineSchema>;

/** The programs a row's line is of: dalbo's own, or git's in a block (slice-013a, Design 12). */
export const programSchema = z.enum(["dalbo", "git"]);
export type Program = z.output<typeof programSchema>;

/** What stands in a withheld value's place (slice-013a, Design 3). */
export const WITHHELD = cliWordSchema.parse("<withheld>");

/** A word as a command line would need it: as it is, or in double quotes, `"` as `\"` (chosen 7). */
export const quoted = (word: CliWord): CliWord =>
  /^[^\s"']+$/u.test(word) ? word : cliWordSchema.parse(`"${word.replaceAll('"', '\\"')}"`);

/** The option a word names, `--relay` of `--relay=…`; null for a word that isn't an option. */
const optionIn = (word: CliWord): TermWord | null => {
  const [name = ""] = word.split("=");
  return word.startsWith("--") ? termWordSchema.parse(name) : null;
};

/** Whether an option's value is withheld: `--relay`, by its mark. */
const isWithheld = (option: TermWord | null): boolean =>
  option !== null && markOf(option) === "withheld";

/**
 * The words, each withheld value as `<withheld>`: after its option, or in `--relay=…`; and inside a
 * word that's a whole line, as `dalbo cmd`'s lines are.
 */
export const withheldIn = (words: readonly CliWord[]): readonly CliWord[] =>
  words.map((given, at) => {
    const word = withinLine(given);
    const before = words[at - 1];
    if (before !== undefined && !before.includes("=") && isWithheld(optionIn(before))) {
      return WITHHELD;
    }
    const option = optionIn(word);
    return word.includes("=") && isWithheld(option)
      ? cliWordSchema.parse(`${String(option)}=${WITHHELD}`)
      : word;
  });

/** A word holding a line of words, its withheld values withheld; any other word as it is. */
const withinLine = (word: CliWord): CliWord => {
  const inner = /\s/u.test(word) ? splitWords(commandLineSchema.parse(word)) : null;
  if (inner === null) return word;
  const held = withheldIn(inner);
  return held.every((each, at) => each === inner[at])
    ? word
    : cliWordSchema.parse(held.map((each) => quoted(each)).join(" "));
};

/** `commandTyped` (Design 2): the words as the shell gave them, after the program, withheld applied. */
export const typedOf = (words: readonly CliWord[], program: Program = "dalbo"): CommandLine =>
  commandLineSchema.parse([program, ...withheldIn(words).map((word) => quoted(word))].join(" "));

/** Each option a usage takes, in the order it's declared, and whether it takes a value. */
const optionsOf = (usage: Usage): ReadonlyMap<TermWord, boolean> =>
  new Map(usage.flatMap((term) => optionTerms(term)));

const optionTerms = (term: UsageTerm): readonly (readonly [TermWord, boolean])[] => {
  if (term.type === "option") {
    return term.names.map(
      (name) => [termWordSchema.parse(name), term.metavar !== undefined] as const,
    );
  }
  if (term.type === "optional" || term.type === "multiple" || term.type === "sequence") {
    return term.terms.flatMap((each) => optionTerms(each));
  }
  if (term.type === "exclusive") {
    return term.terms.flatMap((each) => each.flatMap((one) => optionTerms(one)));
  }
  return [];
};

/** The words read as a command does: its positionals, and each option given with its value. */
const givenIn = (words: readonly CliWord[], takesValue: ReadonlyMap<TermWord, boolean>) => {
  const positionals: CliWord[] = [];
  const options = new Map<TermWord, CliWord | null>();
  const rest = [...words];
  for (let word = rest.shift(); word !== undefined; word = rest.shift()) {
    const option = optionIn(word);
    if (option === null) {
      positionals.push(word);
    } else if (takesValue.get(option) === true) {
      const inline = word.indexOf("=");
      options.set(
        option,
        inline === -1
          ? (rest.shift() ?? cliWordSchema.parse(""))
          : cliWordSchema.parse(word.slice(inline + 1)),
      );
    } else {
      options.set(option, null);
    }
  }
  return { positionals, options };
};

/**
 * `resolvedToCommand` (chosen 4): `dalbo <name>`, its positionals, then each option given, in the
 * order the command declares them, a flag as `--flag`; withheld applied, and quoted so it reads back.
 */
export const resolvedOf = (
  name: CommandName,
  words: readonly CliWord[],
  options: Parser,
): CommandLine => {
  const takesValue = optionsOf(options.usage);
  const given = givenIn(words, takesValue);
  const ordered = wordsOf(options.usage)
    .filter((word, at, all) => word.startsWith("--") && all.indexOf(word) === at)
    .flatMap((option) => {
      const value = given.options.get(option);
      if (value === undefined) return [];
      const named = cliWordSchema.parse(option);
      return value === null ? [named] : [named, value];
    });
  const named = name.split(" ").map((word) => cliWordSchema.parse(word));
  return typedOf([...named, ...given.positionals, ...ordered]);
};

/**
 * A command line's words (chosen 7): split on spaces; `"…"` and `'…'` keep spaces, `\"` inside
 * double quotes is a quote; `$`, backticks, `*` and `~` are text. Null when a quote is left open.
 */
export const splitWords = (line: CommandLine): readonly CliWord[] | null => {
  const words: CliWord[] = [];
  let word = "";
  let started = false;
  let quote: '"' | "'" | null = null;
  for (let at = 0; at < line.length; at += 1) {
    const char = line.charAt(at);
    if (quote !== null) {
      if (quote === '"' && char === "\\" && line.charAt(at + 1) === '"') {
        word += '"';
        at += 1;
      } else if (char === quote) {
        quote = null;
      } else {
        word += char;
      }
    } else if (char === '"' || char === "'") {
      quote = char;
      started = true;
    } else if (/\s/u.test(char)) {
      if (started) words.push(cliWordSchema.parse(word));
      word = "";
      started = false;
    } else {
      word += char;
      started = true;
    }
  }
  if (quote !== null) return null;
  if (started) words.push(cliWordSchema.parse(word));
  return words;
};
