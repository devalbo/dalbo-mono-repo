import { canonicalJson } from "../factId.ts";

/**
 * Words as the JSON store's pages write them (slice-003a3, Design 7; chosen 5): what dalbo writes is
 * what the formatter leaves, so a value is written plain only when it's words no Markdown reads
 * otherwise, and in a code span when it isn't.
 */

/** Letters, numbers, single spaces and the punctuation Markdown leaves alone, neither end a space. */
const PLAIN = /^[\p{L}\p{N}.,:;'"()/?!-]+(?: [\p{L}\p{N}.,:;'"()/?!-]+)*$/u;

/** `text` in a code span, its fence longer than any run of backticks in it, padded where it must be. */
export const codeSpan = (text: string): string => {
  const longest = Math.max(0, ...[...text.matchAll(/`+/gu)].map(([run]) => run.length));
  const fence = "`".repeat(longest + 1);
  const pad = text.startsWith("`") || text.endsWith("`") || text.trim() === "" ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
};

/** Words written as they are when they read so, else in a code span; a line break always is one. */
export const said = (text: string): string => (PLAIN.test(text) ? text : codeSpan(text));

/** A field's value, as a page writes it: none, a number or yes and no, words, or its JSON. */
export const valueSaid = (value: unknown): string => {
  if (value === null) return "none";
  if (typeof value === "string") return said(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return codeSpan(canonicalJson(value));
};
