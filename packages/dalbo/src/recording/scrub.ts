import {
  type CliWord,
  cliWordSchema,
  type CommandLine,
  commandLineSchema,
  quoted,
  splitWords,
} from "../cli/words.ts";
import { type Found, type SecretKind, secretsIn } from "../secrets/shapes.ts";
import { commandIn, kindOf } from "./marks.ts";
import {
  optionIn,
  type Part,
  type ReadWord,
  readWords,
  type ReadWords,
  startsWithDash,
  UNREAD,
} from "./reader.ts";

/**
 * A secret never kept in a command's record (slice-012a, Design 1): a line's words, or free text, in;
 * each secret found taken out, the words for what it was in its place, never any of it. Judged by
 * place first (a withheld option's value; in a dalbo command not read, an unknown option's), then by
 * shape. Best effort: a password typed as a stray word, with no shape, is kept. Scrubbing twice
 * gives what once does.
 */

/** What's put in place of a secret dalbo can't say the kind of. */
export const REDACTED = cliWordSchema.parse("***redacted***");

/** What's put in place of a secret of a kind dalbo can say. */
export const redactedAs = (kind: SecretKind): CliWord =>
  cliWordSchema.parse(`***redacted: ${kind}***`);

/** The words already put in a secret's place, now's and those of rows before (`<withheld>`). */
const PLACEHOLDER = /\*\*\*redacted(?:: [a-z ]+)?\*\*\*|<withheld>/gu;

const isPlaceholder = (word: string): boolean =>
  [...word.matchAll(PLACEHOLDER)].some((match) => match[0] === word);

/** Where `text` holds a word already put in a secret's place. */
const placeholdersIn = (text: string) =>
  [...text.matchAll(PLACEHOLDER)].map((match) => ({
    start: match.index,
    end: match.index + match[0].length,
  }));

/** Free text, by shape alone (`invokedBecause`, `errorMessage`): plain text, its caller parses it. */
export const scrubText = (text: string): string =>
  secretsIn(text, placeholdersIn(text)).reduceRight(
    (scrubbed, { start, end, kind }) =>
      `${scrubbed.slice(0, start)}${redactedAs(kind)}${scrubbed.slice(end)}`,
    text,
  );

/** A word that names an option: a dash or two, or a Mac's, then a letter or digit; not `-----BEGIN`. */
const OPTION_LIKE = /^(?:--?|[\u2013\u2014])[A-Za-z0-9]/u;

/** An unknown option's value: the kind its shape says, or `***redacted***`. */
const valueAs = (value: string): CliWord => {
  const [found] = secretsIn(value);
  return found === undefined ? REDACTED : redactedAs(found.kind);
};

/** Where an unknown option's word gives its value inline: after its name's first `=` or `:`. */
const inlineAt = (word: CliWord): number => {
  const at = word.slice(1).search(/[=:]/u);
  return at === -1 ? -1 : at + 1;
};

/** A word's value put by place, or null when its place isn't a secret's. */
const byPlace = ({ word, part }: ReadWord, before: ReadWord | undefined): CliWord | null => {
  if (isPlaceholder(word)) return null;
  const kind = part.is === "value" && part.of !== null ? kindOf(part.of) : null;
  if (kind !== null) return redactedAs(kind);
  const option = optionIn(word);
  const inline = option === null ? null : kindOf(option);
  if (inline !== null && word.includes("=")) {
    const value = word.slice(word.indexOf("=") + 1);
    return isPlaceholder(value) ? null : cliWordSchema.parse(`${option}=${redactedAs(inline)}`);
  }
  // The word after a lone withheld option Optique took as an argument, after `--` (cl-albo1 msg 344).
  const lone = before?.part.is === "positional" ? optionIn(before.word) : null;
  const after = lone === null ? null : kindOf(lone);
  return after === null || before?.word.includes("=") === true ? null : redactedAs(after);
};

/** Each word's part, an unknown option's taken as a positional: for a line judged by shape alone. */
export const byShapeAlone = (read: ReadWords): ReadWords =>
  read.map(({ word, part }) =>
    part.is === "option" && !part.known ? { word, part: { is: "positional" } } : { word, part },
  );

/** The words, each judged by place, then by unknown options, then by shape (`scrubWords`). */
const judged = (read: ReadWords): readonly CliWord[] => {
  const out = new Map<number, CliWord>();
  for (const [at, each] of read.entries()) {
    const placed = byPlace(each, read[at - 1]);
    if (placed !== null) out.set(at, placed);
  }
  for (const [at, { word, part }] of read.entries()) {
    if (part.is !== "option" || part.known || out.has(at) || !OPTION_LIKE.test(word)) continue;
    unknownValue(read, at, word, out);
  }
  for (const [at, { word }] of read.entries()) {
    if (out.has(at) || isPlaceholder(word)) continue;
    if (/^wss?:\/\//iu.test(word)) out.set(at, redactedAs("a relay address"));
    else if (/\s/u.test(word.replaceAll(PLACEHOLDER, ""))) out.set(at, withinWord(read, at, word));
  }
  return byShape(read, out);
};

/**
 * An option the command doesn't have, in words dalbo couldn't read: its value, after `=` or `:`, or
 * the next word unless that begins with a dash, put as its shape's kind, or `***redacted***`.
 */
const unknownValue = (
  read: ReadWords,
  at: number,
  word: CliWord,
  out: Map<number, CliWord>,
): void => {
  const inline = inlineAt(word);
  if (inline !== -1) {
    const value = word.slice(inline + 1);
    if (value !== "" && !isPlaceholder(value)) {
      out.set(at, cliWordSchema.parse(`${word.slice(0, inline + 1)}${valueAs(value)}`));
    }
    return;
  }
  const next = read[at + 1];
  if (next === undefined || out.has(at + 1) || startsWithDash(next.word)) return;
  if (!isPlaceholder(next.word)) out.set(at + 1, valueAs(next.word));
};

/** Whether the words are `dalbo cmd`'s, whose positionals after its block's id are lines. */
const isLineOfCmd = (read: ReadWords, at: number): boolean => {
  const named = read.filter(({ part }) => part.is === "command").map(({ word }) => word);
  const first = read.findIndex(({ part }) => part.is === "positional");
  return named.join(" ") === "cmd" && read[at]?.part.is === "positional" && at > first;
};

/** A word holding words: a line of `cmd`'s, judged as its own command; any other, by place and shape. */
const withinWord = (read: ReadWords, at: number, word: CliWord): CliWord => {
  if (isLineOfCmd(read, at)) return cliWordSchema.parse(scrubLine(commandLineSchema.parse(word)));
  const inner = splitWords(commandLineSchema.parse(word));
  if (inner === null) return cliWordSchema.parse(scrubText(word));
  const scrubbed = judged(byShapeAlone(readWords(inner, UNREAD)));
  if (scrubbed.join("\u0000") === inner.join("\u0000")) return word;
  // One word left, a key given whole as one word: itself, not quoted, so a second pass knows it.
  const [alone] = scrubbed;
  if (scrubbed.length === 1 && alone !== undefined) return alone;
  return cliWordSchema.parse(scrubbed.map((each) => quoted(each)).join(" "));
};

/** A word in the line the shapes read: where it starts and ends there, its text now, and whether it's judged already. */
interface Cell {
  readonly start: number;
  readonly end: number;
  readonly text: string;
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
      return [
        { ...cell, text: `${cell.text.slice(0, start - cell.start)}${redactedAs(kind)}${rest}` },
      ];
    }
    return rest === "" ? [] : [{ ...cell, text: rest }];
  });

/**
 * The words not judged yet, by shape, over them as one line, so a key pasted as many words, or
 * `password: hunter2`, is taken whole.
 */
const byShape = (read: ReadWords, out: ReadonlyMap<number, CliWord>): readonly CliWord[] => {
  let offset = 0;
  const cells = read.map(({ word }, at): Cell => {
    const placed = out.get(at);
    const cell = {
      start: offset,
      end: offset + word.length,
      text: placed ?? word,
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
  reading: readonly { readonly part: Part }[],
): readonly CliWord[] =>
  judged(words.map((word, at) => ({ word, part: reading[at]?.part ?? { is: "positional" } })));

/** The program words a kept line begins with, and whether dalbo judges the rest as its command. */
const programOf = (
  words: readonly CliWord[],
): { readonly skip: number; readonly dalbo: boolean } => {
  const [first, second] = words;
  if (first === "dalbo") return { skip: 1, dalbo: true };
  if (first === "pnpm" && second === "dalbo") return { skip: 2, dalbo: true };
  if (first === "git" || first === "echo" || first === "cd") return { skip: 1, dalbo: false };
  return { skip: 0, dalbo: true };
};

/**
 * A whole line kept (a block's, `dalbo …`, `git …`): a dalbo line judged as its command, not read;
 * git, `echo` and `cd` by shape alone; any other as a dalbo command not read; one that won't split,
 * a quote left open, `***redacted***` whole.
 */
export const scrubLine = (line: CommandLine): CommandLine => {
  const words = splitWords(line);
  if (words === null) return commandLineSchema.parse(REDACTED);
  const { skip, dalbo } = programOf(words);
  const rest = words.slice(skip);
  const named = skip === 0 ? null : commandIn(rest);
  const read = readWords(rest, named === null ? UNREAD : { ...named, read: false });
  const scrubbed = judged(dalbo ? read : byShapeAlone(read));
  return commandLineSchema.parse(
    [...words.slice(0, skip), ...scrubbed].map((word) => quoted(word)).join(" "),
  );
};
