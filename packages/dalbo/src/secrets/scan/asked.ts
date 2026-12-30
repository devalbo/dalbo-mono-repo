import { type FilePath, filePathSchema } from "dalbo-facts";
import type { CliWord } from "#src/cli/words.ts";
import { type Place, placeSchema } from "./row.ts";

/** What `bin/scrubCheck.ts` is asked, read from its words (slice-012a, Design 4; slice-024, Designs 1 to 5). */

export const USAGE = [
  "usage: scrubCheck.ts [<export zip>] [--pending <file>…] [--text <file>…]",
  "       scrubCheck.ts --repo [--allowed <list>] [--json]",
  "       scrubCheck.ts --row <file>:<line> --allowed <list>",
].join("\n");

export type Asked =
  | { readonly is: "wrong" }
  | { readonly is: "repo"; readonly list: FilePath | null }
  | { readonly is: "row"; readonly place: Place; readonly list: FilePath }
  | {
      readonly is: "files";
      readonly zip: FilePath | null;
      readonly pending: readonly FilePath[];
      readonly texts: readonly FilePath[];
    };

const WRONG: Asked = { is: "wrong" };

/** A word as a file's path, or null when it's an option, empty or not there. */
const pathIn = (word: CliWord | undefined): FilePath | null =>
  word === undefined || word === "" || word.startsWith("-") ? null : filePathSchema.parse(word);

/** The list `--allowed <list>` names, those two words and nothing else; null for anything else. */
const listIn = (words: readonly CliWord[]): FilePath | null =>
  words.length === 2 && words[0] === "--allowed" ? pathIn(words[1]) : null;

const repoAsked = (rest: readonly CliWord[]): Asked => {
  if (rest.length === 0) return { is: "repo", list: null };
  const list = listIn(rest);
  return list === null ? WRONG : { is: "repo", list };
};

const rowAsked = ([where, ...rest]: readonly CliWord[]): Asked => {
  const place = placeSchema.safeParse(where);
  const list = listIn(rest);
  return place.success && list !== null ? { is: "row", place: place.data, list } : WRONG;
};

/** The files after each option, and the option the next is for. */
interface Sorted {
  readonly pending: readonly FilePath[];
  readonly texts: readonly FilePath[];
  readonly into: "pending" | "texts" | null;
}

const NONE_SORTED: Sorted = { pending: [], texts: [], into: null };

/** `sorted` with `word` taken: an option, or a file for the one before it; null for anything else. */
const sortedWith = (sorted: Sorted, word: CliWord): Sorted | null => {
  if (word === "--pending") return { ...sorted, into: "pending" };
  if (word === "--text") return { ...sorted, into: "texts" };
  const path = pathIn(word);
  return path === null || sorted.into === null
    ? null
    : { ...sorted, [sorted.into]: [...sorted[sorted.into], path] };
};

/** An export first, then files after `--pending` and `--text`; no list is read for them (Design 3). */
const filesAsked = (words: readonly CliWord[]): Asked => {
  const zip = pathIn(words[0]);
  const sorted = (zip === null ? words : words.slice(1)).reduce<Sorted | null>(
    (so, word) => (so === null ? null : sortedWith(so, word)),
    NONE_SORTED,
  );
  if (sorted === null) return WRONG;
  const { pending, texts } = sorted;
  return zip === null && pending.length === 0 && texts.length === 0
    ? WRONG
    : { is: "files", zip, pending, texts };
};

/** `json` is whether a result was asked for, which the repo's scan alone has. */
export const askedOf = (words: readonly CliWord[], json: boolean): Asked => {
  const [first, ...rest] = words;
  if (first === "--repo") return repoAsked(rest);
  if (json) return WRONG;
  if (first === "--row") return rowAsked(rest);
  return filesAsked(words);
};
