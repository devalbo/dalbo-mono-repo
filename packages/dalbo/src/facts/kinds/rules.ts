/**
 * The rules across a row's fields (slice-003a2a, Design 4): each a `.refine` on its kind, with its own
 * words, so a row that breaks one is refused, naming the rule.
 */

/** Both set, or neither. */
export const bothOrNeither = (a: unknown, b: unknown): boolean => (a === null) === (b === null);

/** Exactly one of the two set. */
export const exactlyOne = (a: unknown, b: unknown): boolean => (a === null) !== (b === null);

/** All set, or none. */
export const allOrNone = (values: readonly unknown[]): boolean =>
  values.every((value) => value === null) || values.every((value) => value !== null);

/** Set when `when`, and only then. */
export const setWhen = (value: unknown, when: boolean): boolean => (value !== null) === when;
