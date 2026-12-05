import { SLICE_ID } from "../facts/coordSchema.ts";

/**
 * Slice ids, as bfg-mono-repo numbers its work items (docs/work-items.md there): `slice-` and three
 * digits for a top-level slice (`slice-273`), never reused; then one level more for each step down,
 * alternating one letter and one number (devalbo, 2026-12-05): `slice-273c` is slice-273's third
 * child, `slice-273c2` that child's second, then `slice-273c2a`, `slice-273c2a1`. A number level
 * may pass 9 (`slice-273c12`) and never starts with 0. A child takes the other kind from its
 * parent's last level.
 *
 * So an id says where the slice sits, and its parent is its id less its last level.
 */

/** One level: a letter, or a number. */
const LEVEL = /[a-z]|[1-9]\d*/gu;

/** The letters a child can take, in order: a to z. */
const LETTERS = Array.from({ length: 26 }, (_, index) => String.fromCodePoint(97 + index));

/** A slice's levels below the top (`slice-273c12a` → c, 12, a); null for an id that isn't one. */
const levelsOf = (id: string): readonly string[] | null =>
  SLICE_ID.test(id)
    ? [...id.replace(/^slice-\d+/u, "").matchAll(LEVEL)].map(([level]) => level)
    : null;

/** A slice's parent, read from its id: null for a top-level slice, or an id that isn't one. */
export const parentOf = (id: string): string | null => {
  const last = levelsOf(id)?.at(-1);
  return last === undefined ? null : id.slice(0, -last.length);
};

/** How deep a slice sits: 0 for a top-level slice, 1 for its children, and so on. */
export const depthOf = (id: string): number => levelsOf(id)?.length ?? 0;

/** The next top-level id: one more than the highest number any slice has had. */
export const nextTopId = (known: Iterable<string>): string => {
  const numbers = [...known].map((id) => Number(SLICE_ID.exec(id)?.[1] ?? 0));
  return `slice-${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`;
};

/**
 * A parent's next child, the other kind from the parent's last level: under a number (a top-level
 * slice, or `slice-273c2`), its first letter not yet taken, and null once all 26 are; under a
 * letter, its first number not yet taken, from 1, without end.
 */
export const nextChildId = (parent: string, known: ReadonlySet<string>): string | null => {
  if (/[a-z]$/u.test(parent)) {
    let number = 1;
    while (known.has(`${parent}${number}`)) {
      number += 1;
    }
    return `${parent}${number}`;
  }
  return LETTERS.map((letter) => `${parent}${letter}`).find((id) => !known.has(id)) ?? null;
};
