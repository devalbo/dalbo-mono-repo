import {
  type CliWord,
  cliWordSchema,
  type CommandLine,
  commandLineSchema,
  quoted,
  splitWords,
} from "../cli/words.ts";
import { type Found, type SecretKind, secretsIn } from "../secrets/shapes.ts";
import { type Parser, parseSync } from "@optique/core";
import {
  commandIn,
  isAgentValued,
  kindOf,
  markOf,
  type TermWord,
  termWordSchema,
} from "./marks.ts";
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
 * A secret never kept in a command's record (slice-012a, Design 1 as amended at the build): a line's
 * words, or free text, in; each secret found taken out, the words for what it was in its place,
 * never any of it. In a command read, judged by place (a withheld option's value), then by shape;
 * best effort: a password typed as a stray word, with no shape, is kept. In one dalbo couldn't read,
 * only what's known safe is kept (A2). Scrubbing twice gives what once does.
 */

/** What's put in place of a secret dalbo can't say the kind of (A1): what rows before hold too. */
export const WITHHELD = cliWordSchema.parse("<withheld>");

/** What's put in place of a secret of a kind dalbo can say (A1). */
export const withheldAs = (kind: SecretKind): CliWord => cliWordSchema.parse(`<withheld: ${kind}>`);

/** The words already put in a secret's place. */
const PLACEHOLDER = /<withheld(?:: [a-z ]+)?>/gu;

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
      `${scrubbed.slice(0, start)}${withheldAs(kind)}${scrubbed.slice(end)}`,
    text,
  );

/** Where an option's word gives its value inline: after its name's first `=` or `:`. */
const inlineAt = (word: CliWord): number => {
  const at = word.slice(1).search(/[=:]/u);
  return at === -1 ? -1 : at + 1;
};

/** A word's value put by place, or null when its place isn't a secret's. */
const byPlace = ({ word, part }: ReadWord, before: ReadWord | undefined): CliWord | null => {
  if (isPlaceholder(word)) return null;
  const kind = part.is === "value" && part.of !== null ? kindOf(part.of) : null;
  if (kind !== null) return withheldAs(kind);
  const option = optionIn(word);
  const inline = option === null ? null : kindOf(option);
  if (inline !== null && word.includes("=")) {
    const value = word.slice(word.indexOf("=") + 1);
    return isPlaceholder(value) ? null : cliWordSchema.parse(`${option}=${withheldAs(inline)}`);
  }
  // The word after a lone withheld option Optique took as an argument, after `--` (cl-albo1 msg 344).
  const lone = before?.part.is === "positional" ? optionIn(before.word) : null;
  const after = lone === null ? null : kindOf(lone);
  return after === null || before?.word.includes("=") === true ? null : withheldAs(after);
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
  const out = new Map<number, CliWord>();
  for (const [at, each] of read.entries()) {
    const placed = byPlace(each, read[at - 1]);
    if (placed !== null) out.set(at, placed);
  }
  for (const [at, { word }] of read.entries()) {
    if (out.has(at) || isPlaceholder(word)) continue;
    if (/^wss?:\/\//iu.test(word)) out.set(at, withheldAs("a relay address"));
    else if (isLineOfCmd(read, at) || /\s/u.test(word.replaceAll(PLACEHOLDER, "")))
      out.set(at, withinWord(read, at, word));
  }
  return byShape(read, out);
};

/** A value in words not read: an agent's name kept (C7); a withheld option's, its kind (C9); else `<withheld>`. */
const valueKept = (option: TermWord, value: CliWord, known: boolean): CliWord => {
  if (value === "" || isPlaceholder(value)) return value;
  if (known && markOf(option) === "safe" && isAgentValued(option)) return value;
  const kind = known ? kindOf(option) : null;
  return kind === null ? WITHHELD : withheldAs(kind);
};

/** An option's word in words not read: its name as typed, a value after `=` or `:` as `valueKept`. */
const optionKept = (word: CliWord, part: Part): CliWord => {
  const at = inlineAt(word);
  if (at === -1) return word;
  const option = termWordSchema.parse(word.slice(0, at));
  const known = part.is === "option" && part.known;
  return cliWordSchema.parse(
    `${option}${word.charAt(at)}${valueKept(option, cliWordSchema.parse(word.slice(at + 1)), known)}`,
  );
};

/** An option's name (C10): `-`, `--` or a Mac's dash, a letter, letters, digits, dashes; or `--`. */
const OPTION_NAME = /^(?:-{1,2}|[\u2013\u2014])[A-Za-z][A-Za-z0-9-]*$|^--$/u;

/** A dashed word's name: before `=` or `:` where one is given inline. */
const nameIn = (word: CliWord): string => {
  const at = inlineAt(word);
  return at === -1 ? word : word.slice(0, at);
};

/** One word of a command dalbo couldn't read, as A2 keeps it. */
const unreadWord = ({ word, part }: ReadWord): CliWord => {
  if (part.is === "command" || isPlaceholder(word)) return word;
  if (startsWithDash(word))
    return OPTION_NAME.test(nameIn(word)) ? optionKept(word, part) : WITHHELD;
  if (part.is === "value" && part.of !== null) return valueKept(part.of, word, true);
  return WITHHELD;
};

/**
 * A command dalbo couldn't read (A2): the words naming it, each word that begins with a dash as
 * typed, `--` among them, and the value of an option it marks safe; every other word `<withheld>`,
 * a run of them one. Nothing judged by shape: no stray word is kept to judge.
 */
const judgedUnread = (read: ReadWords): readonly CliWord[] =>
  read
    .map((each) => unreadWord(each))
    .filter((word, at, all) => word !== WITHHELD || all[at - 1] !== WITHHELD);

/** The words, as their command was read or not. */
const judged = (read: ReadWords): readonly CliWord[] =>
  read.some(({ read: was }) => was === false) ? judgedUnread(read) : judgedRead(read);

/** Whether the words are `dalbo cmd`'s, whose positionals after its block's id are lines. */
const isLineOfCmd = (read: ReadWords, at: number): boolean => {
  const named = read.filter(({ part }) => part.is === "command").map(({ word }) => word);
  const first = read.findIndex(({ part }) => part.is === "positional");
  return named.join(" ") === "cmd" && read[at]?.part.is === "positional" && at > first;
};

/** A word holding words: a line of `cmd`'s, judged as its own command; any other, by place and shape. */
const withinWord = (read: ReadWords, at: number, word: CliWord): CliWord => {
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
        { ...cell, text: `${cell.text.slice(0, start - cell.start)}${withheldAs(kind)}${rest}` },
      ];
    }
    return rest === "" ? [] : [{ ...cell, text: rest }];
  });

/** The words not judged yet, by shape, over them as one line: a key pasted as many words is taken whole. */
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
  reading: readonly { readonly part: Part; readonly read?: boolean }[],
): readonly CliWord[] =>
  judged(
    words.map((word, at) => ({
      word,
      part: reading[at]?.part ?? { is: "positional" },
      read: reading[at]?.read ?? reading.at(0)?.read,
    })),
  );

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
 * Whether Optique reads a line's options, a withheld option already put in its place left out: what's
 * withheld is optional, so a line read before it was scrubbed is read after (scrubbing twice is once).
 */
const parsed = (parser: Parser, words: readonly CliWord[]): boolean =>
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
