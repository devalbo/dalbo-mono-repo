import type { Parser } from "@optique/core";
import { z } from "zod";
import {
  type CliWord,
  cliWordSchema,
  type CommandLine,
  commandLineSchema,
  quoted,
} from "../cli/words.ts";
import type { CommandName } from "../facts/kinds/brands.ts";
import type { TermWord } from "./marks.ts";
import {
  optionIn,
  type Reading,
  type ReadWord,
  type ReadWords,
  readWords,
  takesValueIn,
  UNREAD,
} from "./reader.ts";
import { byShapeAlone, scrubWords } from "./scrub.ts";

export { commandLineSchema, quoted, splitWords, type CommandLine } from "../cli/words.ts";

/** The programs a row's line is of: dalbo's own, or git's in a block (slice-013a, Design 12). */
export const programSchema = z.enum(["dalbo", "git"]);
export type Program = z.output<typeof programSchema>;

/** What stood in a withheld value's place in rows written before slice-012a (slice-013a, Design 3). */
export const WITHHELD = cliWordSchema.parse("<withheld>");

/** A line kept: the program, then each word, its secrets scrubbed (slice-012a), quoted so it reads back. */
const lineOf = (program: Program, read: ReadWords): CommandLine => {
  const judged = program === "git" ? byShapeAlone(read) : read;
  const scrubbed = scrubWords(
    judged.map(({ word }) => word),
    judged.map(({ part }) => part),
  );
  return commandLineSchema.parse([program, ...scrubbed.map((word) => quoted(word))].join(" "));
};

/**
 * `commandTyped` (Design 2): the words as the shell gave them, after the program, scrubbed,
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
 * `--`, when a positional begins with a dash. Scrubbed, by its own reading, and quoted so it reads
 * back.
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
