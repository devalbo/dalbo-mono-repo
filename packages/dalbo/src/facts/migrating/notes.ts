import { type Label, labelSchema } from "../kinds/brands.ts";

/**
 * What a version-1 note says, read into a label (slice-003a2a, implementation 6): by how it starts,
 * or by one phrase anywhere in it. Any other note gets none and is listed as not read; it's never
 * guessed at. If devalbo reads one otherwise at the review, its words go here, with a test.
 */

/** A note's start, and the label it gives. */
const STARTS: readonly (readonly [string, string])[] = [
  ["picked up", "picked-up"],
  ["landed at", "landed"],
  ["landed on", "landed"],
  ["folded into", "folded-into-another-slice"],
  ["parked:", "parked"],
];

/** Words anywhere in a note, and the label they give. */
const ANYWHERE: readonly (readonly [string, string])[] = [
  ["a dependency not yet on main", "waiting-on-a-dependency"],
];

/** The label a note's words give, or null when they give none. */
export const readNote = (note: string): Label | null => {
  const read =
    STARTS.find(([start]) => note.startsWith(start)) ??
    ANYWHERE.find(([words]) => note.includes(words));
  return read === undefined ? null : labelSchema.parse(read[1]);
};
