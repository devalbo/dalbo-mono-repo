import { type SliceId, sliceIdSchema } from "../facts/sliceSchema.ts";

/**
 * Slice ids, as bfg-mono-repo numbers its work items: `slice-` and three digits for a top-level
 * slice (`slice-273`), never reused; then one level more for each step down, alternating one letter
 * and one number (devalbo, 2026-12-05): `slice-273c` is slice-273's third child, `slice-273c2` that
 * child's second, then `slice-273c2a`, `slice-273c2a1`. A number level may pass 9 (`slice-273c12`)
 * and never starts with 0. A child takes the other kind from its parent's last level.
 *
 * So an id says where the slice sits, and its parent is its id less its last level. Every id these
 * take and give is a `SliceId`: what they build is parsed back into one before it's handed on.
 */

/** One level: a letter, or a number. */
const LEVEL = /[a-z]|[1-9]\d*/gu;

/** A slice id's last level: one letter, or the number at its end. */
const LAST_LEVEL = /(?:[a-z]|[1-9]\d*)$/u;

/** The letters a child can take, in order. */
export const LETTERS = [
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
  "k",
  "l",
  "m",
  "n",
  "o",
  "p",
  "q",
  "r",
  "s",
  "t",
  "u",
  "v",
  "w",
  "x",
  "y",
  "z",
] as const;

/** What follows `slice-`: the top-level number, then the levels below it. */
const PREFIX = "slice-".length;

/** The top-level number, and how many levels below it. */
const partsOf = (id: SliceId): { readonly top: number; readonly levels: number } => {
  const rest = id.slice(PREFIX);
  return {
    top: Number(rest.replace(/\D.*$/u, "")),
    levels: [...rest.replace(/^\d+/u, "").matchAll(LEVEL)].length,
  };
};

/** A slice's parent, read from its id: null for a top-level slice. */
export const parentOf = (id: SliceId): SliceId | null =>
  partsOf(id).levels === 0 ? null : sliceIdSchema.parse(id.replace(LAST_LEVEL, ""));

/** How deep a slice sits: 0 for a top-level slice, 1 for its children, and so on. */
export const depthOf = (id: SliceId): number => partsOf(id).levels;

/** The next top-level id: one more than the highest number any slice has had. */
export const nextTopId = (known: Iterable<SliceId>): SliceId => {
  const numbers = [...known].map((id) => partsOf(id).top);
  return sliceIdSchema.parse(`slice-${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`);
};

/**
 * A parent's next child, the other kind from the parent's last level: under a number (a top-level
 * slice, or `slice-273c2`), its first letter not yet taken, and null once all 26 are; under a
 * letter, its first number not yet taken, from 1, without end.
 */
export const nextChildId = (parent: SliceId, known: ReadonlySet<SliceId>): SliceId | null => {
  if (/[a-z]$/u.test(parent)) {
    let number = 1;
    while (known.has(sliceIdSchema.parse(`${parent}${String(number)}`))) {
      number += 1;
    }
    return sliceIdSchema.parse(`${parent}${String(number)}`);
  }
  return (
    LETTERS.map((letter) => sliceIdSchema.parse(`${parent}${letter}`)).find(
      (id) => !known.has(id),
    ) ?? null
  );
};
