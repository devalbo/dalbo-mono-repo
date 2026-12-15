import type { Parser } from "@optique/core";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type CliWord, cliWordSchema } from "../cli/words.ts";
import type { CommandName } from "../facts/kinds/brands.ts";
import { markOf, type TermWord } from "./marks.ts";
import {
  optionIn,
  type Reading,
  type ReadWord,
  type ReadWords,
  readWords,
  takesValueIn,
  UNREAD,
} from "./reader.ts";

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

/** Whether an option's value is withheld: `--relay`, by its mark. */
const isWithheld = (option: TermWord | null): boolean =>
  option !== null && markOf(option) === "withheld";

/**
 * The words, each withheld value as `<withheld>`: the value of a withheld option, or in `--relay=…`,
 * or after a lone `--relay` taken as an argument; and inside a word that's a whole line, as `dalbo
 * cmd`'s lines are.
 */
const withheldOf = (read: ReadWords): readonly CliWord[] =>
  read.map(({ word, part }, at) => {
    if (part.is === "value" && isWithheld(part.of)) return WITHHELD;
    // The word after a lone `--relay` Optique took as an argument, after `--`: nothing `main`
    // withholds becomes kept (cl-albo1 msg 344).
    const before = read[at - 1];
    if (before?.part.is === "positional" && isWithheld(optionIn(before.word))) return WITHHELD;
    // A withheld option's word, `--relay=…`, is withheld wherever it is: an argument after `--` too.
    const option = optionIn(word);
    return word.includes("=") && isWithheld(option)
      ? cliWordSchema.parse(`${String(option)}=${WITHHELD}`)
      : withinLine(word);
  });

/** The words, read as no command, each withheld value as `<withheld>`. */
export const withheldIn = (words: readonly CliWord[]): readonly CliWord[] =>
  withheldOf(readWords(words, UNREAD));

/** A word holding a line of words, its withheld values withheld; any other word as it is. */
const withinLine = (word: CliWord): CliWord => {
  const inner = /\s/u.test(word) ? splitWords(commandLineSchema.parse(word)) : null;
  if (inner === null) return word;
  const held = withheldIn(inner);
  return held.every((each, at) => each === inner[at])
    ? word
    : cliWordSchema.parse(held.map((each) => quoted(each)).join(" "));
};

/** A line kept: the program, then each word, withheld applied, quoted so it reads back. */
const lineOf = (program: Program, read: ReadWords): CommandLine =>
  commandLineSchema.parse([program, ...withheldOf(read).map((word) => quoted(word))].join(" "));

/**
 * `commandTyped` (Design 2): the words as the shell gave them, after the program, withheld applied,
 * as `reading` reads them; with none given, as no command.
 */
export const typedOf = (
  words: readonly CliWord[],
  program: Program = "dalbo",
  reading: Reading = UNREAD,
): CommandLine => lineOf(program, readWords(words, reading));

/** An option's value: inline after `=`, the next word when it's read as its, `""` with none, or null for a flag. */
const valueOf = (
  word: CliWord,
  next: ReadWord | undefined,
  takesValue: boolean,
): CliWord | null => {
  const inline = word.indexOf("=");
  if (inline !== -1) return cliWordSchema.parse(word.slice(inline + 1));
  if (next?.part.is === "value") return next.word;
  return takesValue ? cliWordSchema.parse("") : null;
};

/** Each option given, by its name, with its value. */
const givenIn = (read: ReadWords, takes: ReadonlyMap<TermWord, boolean>) =>
  new Map(
    read.flatMap(({ word, part }, at) => {
      const option = part.is === "option" && part.known ? optionIn(word) : null;
      return option === null
        ? []
        : [[option, valueOf(word, read[at + 1], takes.get(option) === true)] as const];
    }),
  );

/**
 * `resolvedToCommand` (chosen 4; slice-012b, Design 1): `dalbo <name>`, its positionals, then each
 * option given, in the order the command declares them, a flag as `--flag`; its options first, then
 * `--`, when a positional begins with a dash. Withheld applied, by its own reading, and quoted so it
 * reads back.
 */
export const resolvedOf = (
  name: CommandName,
  words: readonly CliWord[],
  options: Parser,
): CommandLine => {
  const read = readWords(words, { named: 0, options: options.usage, read: true });
  const takes = takesValueIn(options.usage);
  const given = givenIn(read, takes);
  const ordered: ReadWord[] = [...takes.keys()].flatMap((option) => {
    const value = given.get(option);
    if (value === undefined) return [];
    const named: ReadWord = {
      word: cliWordSchema.parse(option),
      part: { is: "option", known: true },
    };
    return value === null ? [named] : [named, { word: value, part: { is: "value", of: option } }];
  });
  const positionals = read.filter(({ part }) => part.is === "positional");
  const command = name
    .split(" ")
    .map((word): ReadWord => ({ word: cliWordSchema.parse(word), part: { is: "command" } }));
  const ended: ReadWord = { word: cliWordSchema.parse("--"), part: { is: "end-of-options" } };
  return lineOf(
    "dalbo",
    positionals.some(({ word }) => word.startsWith("-"))
      ? [...command, ...ordered, ended, ...positionals]
      : [...command, ...positionals, ...ordered],
  );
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
