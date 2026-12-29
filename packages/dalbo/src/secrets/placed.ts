import { type CliWord, cliWordSchema } from "#src/cli/words.ts";
import { kindOf, termWordSchema } from "#src/recording/marks.ts";
import { type ReadWord, type ReadWords, startsWithDash } from "#src/recording/reader.ts";
import type { Found, SecretKind } from "./shapes.ts";
import { inlineAt, isPlaceholder, withheldAs } from "./withheld.ts";

/** A secret known by its place: a withheld option's value, however the option was typed (slice-012a, Design 1). */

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
export const isPlaced = (word: CliWord): boolean =>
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
 * joined dash; a sign of its own between them passed over.
 */
const kindAfter = (read: ReadWords, at: Found["start"]): SecretKind | null => {
  const before = read[isSign(read[at - 1]?.word) ? at - 2 : at - 1];
  return before?.part.is === "positional" &&
    [-1, before.word.length - 1].includes(inlineAt(before.word))
    ? kindTyped(before.word)
    : null;
};

/** The word at `at` with its value put by place, or null when its place isn't a secret's. */
export const byPlace = (
  { word, part }: ReadWord,
  read: ReadWords,
  at: Found["start"],
): CliWord | null => {
  if (isPlaced(word) || isSign(word)) return null;
  const kind = part.is === "value" && part.of !== null ? kindOf(part.of) : null;
  if (kind !== null) return withheldAs(kind);
  const inline = inlinePlaced(word);
  if (inline !== null) return inline;
  const after = kindAfter(read, at);
  return after === null ? null : withheldAs(after);
};
