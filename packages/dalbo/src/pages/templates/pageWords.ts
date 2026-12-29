import { type ShownWords, shownWords } from "dalbo-brands";
import type { FieldValue } from "dalbo-facts";

/**
 * Words as dalbo's pages write them (slice-003a3, Design 7; chosen 5): what dalbo writes is
 * what the formatter leaves, so a value is written plain only when it's words no Markdown reads
 * otherwise, and in a code span when it isn't.
 */

/** A field's text. */
type FieldText = Extract<FieldValue, ReturnType<typeof JSON.stringify>>;

/** Letters, numbers, single spaces and the punctuation Markdown leaves alone, neither end a space. */
const PLAIN = /^[\p{L}\p{N}.,:;'"()/?!-]+(?: [\p{L}\p{N}.,:;'"()/?!-]+)*$/u;

/**
 * `text` in a code span, fenced by the fewest backticks no run of them in it matches, as the
 * formatter fences it, and padded where it must be.
 */
export const codeSpan = (text: FieldText): ShownWords => {
  const runs = new Set([...text.matchAll(/`+/gu)].map(([run]) => run.length));
  const lengths = Array.from({ length: runs.size + 1 }, (_each, at) => at + 1);
  const fence = "`".repeat(Math.min(...lengths.filter((length) => !runs.has(length))));
  const pad = text.startsWith("`") || text.endsWith("`") || text.trim() === "" ? " " : "";
  return shownWords(`${fence}${pad}${text}${pad}${fence}`);
};

/**
 * Words written as they are when they read so, else in a code span; words with a line break as
 * their JSON string, on one line, since the formatter indents a code span's second line.
 */
export const said = (text: FieldText): ShownWords => {
  if (PLAIN.test(text)) return shownWords(text);
  return codeSpan(/[\r\n]/u.test(text) ? JSON.stringify(text) : text);
};

/** A field's value, as a page writes it: none, a number or yes and no, or words. */
export const valueSaid = (value: FieldValue): ShownWords => {
  if (value === null) return shownWords("none");
  return typeof value === "string" ? said(value) : shownWords(String(value));
};
