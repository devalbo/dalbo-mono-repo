import {
  type CliWord,
  cliWordSchema,
  type CommandLine,
  commandLineSchema,
  quoted,
  splitWords,
} from "#src/cli/words.ts";
import {
  type Found,
  type PlainText,
  plainTextSchema,
  type SecretKind,
  secretsIn,
} from "#src/secrets/shapes.ts";
import { judgedUnread } from "#src/secrets/unread.ts";
import {
  inlineAt,
  isPlaceholder,
  PLACEHOLDER,
  placeholdersIn,
  WITHHELD,
  withheldAs,
} from "#src/secrets/withheld.ts";
import { type Parser, parseSync } from "@optique/core";
import type { z } from "zod";
import { commandIn, kindOf, termWordSchema } from "./marks.ts";
import {
  type Part,
  type ReadWord,
  readWords,
  type ReadWords,
  startsWithDash,
  UNREAD,
} from "./reader.ts";

/**
 * A secret never kept in a command's record (slice-012a, Design 1 as amended at the build): a line's
 * words, or free text, in; each secret found taken out, the words for what it was in its place,
 * never any of it. In a command read, judged by place (a withheld option's value), then by shape;
 * best effort: a password typed as a stray word, with no shape, is kept. In one dalbo couldn't read,
 * only what's known safe is kept (A2). Scrubbing twice gives what once does.
 */

export { WITHHELD } from "#src/secrets/withheld.ts";

/** A place in a text the shapes are looked for in. */
type At = Found["start"];

/** Free text, by shape alone (`invokedBecause`, `errorMessage`): plain text, its caller parses it. */
export const scrubText = (given: z.input<typeof plainTextSchema>): PlainText => {
  const text = plainTextSchema.parse(given);
  return secretsIn(text, placeholdersIn(text)).reduceRight(
    (scrubbed, { start, end, kind }) =>
      plainTextSchema.parse(`${scrubbed.slice(0, start)}${withheldAs(kind)}${scrubbed.slice(end)}`),
    text,
  );
};

/** The kind of secret a dashed word's option takes, however it was typed: with one dash or a joined one (`—relay`), in capitals, a value after `=` or `:` left out. */
const kindTyped = (word: CliWord): SecretKind | null => {
  if (!startsWithDash(word)) return null;
  const at = inlineAt(word);
  const name = at === -1 ? word : word.slice(0, at);
  return kindOf(
    termWordSchema.parse(
      name
        .trim()
        .toLowerCase()
        .replace(/^[-\u2013\u2014]+/u, "--"),
    ),
  );
};

/** Whether a word's secret is in its place's words already: the word itself, or a withheld option's value in it. */
const isPlaced = (word: CliWord): boolean =>
  isPlaceholder(word) ||
  (kindTyped(word) !== null && isPlaceholder(word.slice(inlineAt(word) + 1)));

/** A withheld option's value given in its own word, put in its kind's words; null where there's none to put. */
const inlinePlaced = (word: CliWord): CliWord | null => {
  const [kind, at] = [kindTyped(word), inlineAt(word)];
  if (kind === null || at === -1 || at === word.length - 1) return null;
  return cliWordSchema.parse(`${word.slice(0, at + 1)}${withheldAs(kind)}`);
};

/** A sign typed as a word of its own, with a space on each side: it's never a value itself. */
const isSign = (word: CliWord | undefined): boolean => word === "=" || word === ":";

/**
 * The kind of the word after a lone withheld option Optique took as an argument, after `--` (cl-albo1 msg 344), or with a
 * joined dash; or after any withheld option and a sign of its own, which Optique takes for the value.
 */
const kindAfter = (read: ReadWords, at: At): SecretKind | null => {
  const signed = isSign(read[at - 1]?.word);
  const before = read[signed ? at - 2 : at - 1];
  if (before === undefined || (!signed && before.part.is !== "positional")) return null;
  return [-1, before.word.length - 1].includes(inlineAt(before.word))
    ? kindTyped(before.word)
    : null;
};

/** A word's value put by place, or null when its place isn't a secret's. */
const byPlace = ({ word, part }: ReadWord, after: SecretKind | null): CliWord | null => {
  if (isPlaced(word) || isSign(word)) return null;
  const kind = part.is === "value" && part.of !== null ? kindOf(part.of) : null;
  if (kind !== null) return withheldAs(kind);
  const inline = inlinePlaced(word);
  if (inline !== null) return inline;
  return after === null ? null : withheldAs(after);
};

/** Each word's part, an unknown option's taken as a positional: for a line judged by shape alone, as read. */
export const byShapeAlone = (read: ReadWords): ReadWords =>
  read.map(({ word, part }) => ({
    word,
    part: part.is === "option" && !part.known ? { is: "positional" } : part,
    read: true,
  }));

/** The words of a command read, each judged by place, then by shape. */
const judgedRead = (read: ReadWords): readonly CliWord[] => {
  const out = new Map<At, CliWord>();
  for (const [at, each] of read.entries()) {
    const placed = byPlace(each, kindAfter(read, at));
    if (placed !== null) out.set(at, placed);
  }
  for (const [at, { word }] of read.entries()) {
    if (out.has(at) || isPlaced(word)) continue;
    if (/^wss?:\/\//iu.test(word)) out.set(at, withheldAs("a relay address"));
    else if (isLineOfCmd(read, at) || /\s/u.test(word.replaceAll(PLACEHOLDER, "")))
      out.set(at, withinWord(read, at, word));
  }
  return byShape(read, out);
};

/** The words, as their command was read or not. */
const judged = (read: ReadWords): readonly CliWord[] =>
  read.some(({ read: was }) => was === false) ? judgedUnread(read) : judgedRead(read);

/** Whether the words are `dalbo cmd`'s, whose positionals after its block's id are lines. */
const isLineOfCmd = (read: ReadWords, at: At): boolean => {
  const named = read.filter(({ part }) => part.is === "command").map(({ word }) => word);
  const first = read.findIndex(({ part }) => part.is === "positional");
  return named.join(" ") === "cmd" && read[at]?.part.is === "positional" && at > first;
};

/** A word holding words: a line of `cmd`'s, judged as its own command; any other, by place and shape. */
const withinWord = (read: ReadWords, at: At, word: CliWord): CliWord => {
  if (isLineOfCmd(read, at)) return cliWordSchema.parse(scrubLine(commandLineSchema.parse(word)));
  // An option's value given inline: judged alone, its name left outside, so it reads as an option still.
  const inline = startsWithDash(word) ? inlineAt(word) : -1;
  if (inline !== -1) {
    const value = withinWord(read, -1, cliWordSchema.parse(word.slice(inline + 1)));
    return cliWordSchema.parse(`${word.slice(0, inline + 1)}${value}`);
  }
  const inner = splitWords(commandLineSchema.parse(word));
  if (inner === null) return cliWordSchema.parse(scrubText(word));
  const scrubbed = judgedRead(byShapeAlone(readWords(inner, UNREAD)));
  if (scrubbed.join("\u0000") === inner.join("\u0000")) return word;
  // One word left, a key given whole as one word: itself, not quoted, so a second pass knows it.
  const [alone] = scrubbed;
  if (scrubbed.length === 1 && alone !== undefined) return alone;
  return cliWordSchema.parse(scrubbed.map((each) => quoted(each)).join(" "));
};

/** A word in the line the shapes read: where it starts and ends there, its text now, and whether it's judged already. */
interface Cell {
  readonly start: At;
  readonly end: At;
  readonly text: PlainText;
  readonly judged: boolean;
}

/**
 * The cells, a secret's span taken out: its first word keeps what's before it, then the words for
 * its kind, then what's after it when it ends in that word; the words inside it go, and its last
 * word keeps what's after it. A word judged already, by its place, keeps the words it was given.
 */
const cut = (cells: readonly Cell[], { start, end, kind }: Found): readonly Cell[] =>
  cells.flatMap((cell) => {
    if (cell.judged || cell.end <= start || cell.start >= end) return [cell];
    const rest = cell.end > end ? cell.text.slice(end - cell.start) : "";
    if (cell.start <= start) {
      const before = cell.text.slice(0, start - cell.start);
      return [{ ...cell, text: plainTextSchema.parse(`${before}${withheldAs(kind)}${rest}`) }];
    }
    return rest === "" ? [] : [{ ...cell, text: plainTextSchema.parse(rest) }];
  });

/** The words not judged yet, by shape, over them as one line: a key pasted as many words is taken whole. */
const byShape = (read: ReadWords, out: ReadonlyMap<At, CliWord>): readonly CliWord[] => {
  let offset = 0;
  const cells = read.map(({ word }, at): Cell => {
    const placed = out.get(at);
    const cell = {
      start: offset,
      end: offset + word.length,
      text: plainTextSchema.parse(placed ?? word),
      judged: placed !== undefined,
    };
    offset += word.length + 1;
    return cell;
  });
  const text = read.map(({ word }) => word).join(" ");
  // A word judged by its place doesn't hide a shape that starts there: `--relay -----BEGIN …` takes
  // the key's words after it too (cl-rv1's V2, run over the build).
  const found = secretsIn(text, placeholdersIn(text));
  return found
    .toReversed()
    .reduce<readonly Cell[]>((done, span) => cut(done, span), cells)
    .map(({ text: each }) => cliWordSchema.parse(each));
};

/**
 * `scrubWords` (Design 1, the contract clarified): a command line's words, and slice-012b's reading
 * of them (`readWords`'), each word's part, in; the words out, each secret in its place's words. A
 * word the reading doesn't reach is judged as a positional, by shape.
 */
export const scrubWords = (
  words: readonly CliWord[],
  reading: readonly { readonly part: Part; readonly read?: boolean }[],
): readonly CliWord[] =>
  judged(
    words.map((word, at): ReadWord => {
      const read = reading[at]?.read ?? reading.at(0)?.read;
      const part = reading[at]?.part ?? { is: "positional" };
      return { word, part, ...(read === undefined ? {} : { read }) };
    }),
  );

/** The program words a kept line begins with, and whether dalbo judges the rest as its command. */
const programOf = (words: readonly CliWord[]): { readonly skip: At; readonly dalbo: boolean } => {
  const [first, second] = words;
  if (first === "dalbo") return { skip: 1, dalbo: true };
  if (first === "pnpm" && second === "dalbo") return { skip: 2, dalbo: true };
  if (first === "git" || first === "echo" || first === "cd") return { skip: 1, dalbo: false };
  return { skip: 0, dalbo: true };
};

/**
 * Whether Optique reads a line's options, as they are or a withheld option already put in its place left out: what's
 * withheld is optional, so a line read before it was scrubbed is read after (scrubbing twice is once).
 */
const parsed = (parser: Parser, words: readonly CliWord[]): boolean =>
  parseSync(parser, words).success ||
  parseSync(
    parser,
    words.filter(
      (word, at) =>
        !isPlaceholder(word) &&
        !(startsWithDash(word) && isPlaceholder(word.slice(inlineAt(word) + 1))) &&
        !(startsWithDash(word) && inlineAt(word) === -1 && isPlaceholder(words[at + 1] ?? "")),
    ),
  ).success;

/**
 * A whole line kept (a block's, `dalbo …`, `git …`): a dalbo line judged as its command, read where
 * Optique reads it and A2's where it doesn't; git, `echo` and `cd` by shape alone; any other as a
 * command dalbo couldn't read; one that won't split, a quote left open, `<withheld>` whole.
 */
export const scrubLine = (line: CommandLine): CommandLine => {
  const words = splitWords(line);
  if (words === null) return commandLineSchema.parse(WITHHELD);
  const { skip, dalbo } = programOf(words);
  const rest = words.slice(skip);
  const named = skip === 0 ? null : commandIn(rest);
  const read = readWords(
    rest,
    named === null ? UNREAD : { ...named, read: parsed(named.parser, rest.slice(named.named)) },
  );
  const scrubbed = judged(dalbo ? read : byShapeAlone(read));
  return commandLineSchema.parse(
    [...words.slice(0, skip), ...scrubbed].map((word) => quoted(word)).join(" "),
  );
};
