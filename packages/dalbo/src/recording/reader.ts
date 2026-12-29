import type { Usage } from "@optique/core/usage";
import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { CliWord } from "#src/cli/words.ts";
import { leavesOf, markOf, type TermWord, termWordSchema } from "./marks.ts";

/**
 * The one reading of a command's words that dalbo keeps (slice-012b, Design 1): each word and its
 * part, for `commandTyped` and `resolvedToCommand` both. For a command Optique read, the property
 * test holds it to Optique's trace, word for word.
 */

/** A word's part in a command line. */
export type Part =
  | { readonly is: "command" }
  | { readonly is: "positional" }
  | { readonly is: "option"; readonly known: boolean }
  | { readonly is: "value"; readonly of: TermWord | null }
  | { readonly is: "end-of-options" };

/** A word of a command line, its part, and whether Optique read its command (unsaid: it did). */
export interface ReadWord {
  readonly word: CliWord;
  readonly part: Part;
  readonly read?: boolean;
}

export type ReadWords = readonly ReadWord[];

const wordsNamedSchema = counted("how many words name a command", z.int().nonnegative());

/**
 * What the reader is given: how many words name the command; the options of the command they name,
 * or null when they name none; and whether Optique read it, where it takes a word that begins with a
 * dash as an option's value, as Optique did.
 */
export interface Reading {
  readonly named: Inferred<typeof wordsNamedSchema>;
  readonly options: Usage | null;
  readonly read: boolean;
}

/** Words read as no command: nothing named, no options, not read. */
export const UNREAD: Reading = { named: 0, options: null, read: false };

/** A dash a word may begin with: the shell's, or one a Mac has joined (`—relay`; slice-012a, Design 1). */
export const startsWithDash = (word: CliWord): boolean => /^[-\u2013\u2014]/u.test(word);

/** The option a word names, `--relay` of `--relay=…`; null for a word that doesn't begin with a dash. */
export const optionIn = (word: CliWord): TermWord | null => {
  const [name = ""] = word.split("=");
  return startsWithDash(word) ? termWordSchema.parse(name) : null;
};

/** Each option a usage takes, by each of its names, and whether it takes a value. */
export const takesValueIn = (usage: Usage | null): ReadonlyMap<TermWord, boolean> =>
  new Map(
    leavesOf(usage ?? []).flatMap((leaf): readonly (readonly [TermWord, boolean])[] =>
      leaf.type === "option"
        ? leaf.names.map((name) => [termWordSchema.parse(name), leaf.metavar !== undefined])
        : [],
    ),
  );

/** Where the reader is: the option waiting for its value, if any, and whether `--` has been read. */
interface At {
  readonly awaiting: TermWord | null;
  readonly ended: boolean;
}

/** Whether `word` is the value of the option waiting for one. */
const isValue = (word: CliWord, awaiting: TermWord | null, reading: Reading): boolean =>
  awaiting !== null && (reading.read || markOf(awaiting) === "withheld" || !startsWithDash(word));

/**
 * A word after the command's name: an option's value; after `--`, a positional; `--` itself; an
 * option, of its own, known or not, waiting for its value when it takes one and has no `=`; or a
 * positional. In a command Optique read, a word with a dash that isn't one of its options is an
 * argument, as Optique took it. An option the command doesn't have waits only when it's withheld, so the word after
 * `--relay` is never kept, whatever was read before it: in words not read, after `--` too (cl-rv1's review, 1).
 */
const partOf = (
  word: CliWord,
  at: At,
  reading: Reading,
  takes: ReadonlyMap<TermWord, boolean>,
): { readonly part: Part; readonly next: At } => {
  if (isValue(word, at.awaiting, reading)) {
    return { part: { is: "value", of: at.awaiting }, next: { ...at, awaiting: null } };
  }
  const option = word === "--" ? null : optionIn(word);
  if (word === "--" && !at.ended) {
    return { part: { is: "end-of-options" }, next: { awaiting: null, ended: true } };
  }
  // After `--`, a positional; but, in words not read, a withheld option, so its value is never kept.
  const ended = option !== null && at.ended && (reading.read || markOf(option) !== "withheld");
  // Optique read the command, so a word with a dash it has no option for is one it took as an argument.
  if (option === null || ended || (reading.read && !takes.has(option))) {
    return { part: { is: "positional" }, next: { ...at, awaiting: null } };
  }
  const waits = !word.includes("=") && (takes.get(option) ?? markOf(option) === "withheld");
  return {
    part: { is: "option", known: takes.has(option) },
    next: { ...at, awaiting: waits ? option : null },
  };
};

/** Each word and its part: the command's name first, then each word after it, as `partOf` reads it. */
export const readWords = (words: readonly CliWord[], reading: Reading): ReadWords => {
  const takes = takesValueIn(reading.options);
  const read: ReadWord[] = [];
  let at: At = { awaiting: null, ended: false };
  for (const [index, word] of words.entries()) {
    if (index < reading.named) {
      read.push({ word, part: { is: "command" }, read: reading.read });
    } else {
      const { part, next } = partOf(word, at, reading, takes);
      read.push({ word, part, read: reading.read });
      at = next;
    }
  }
  return read;
};
