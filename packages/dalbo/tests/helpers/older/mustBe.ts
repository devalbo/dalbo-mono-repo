import type { ShownWords } from "dalbo-brands";

/** A value that has to be there for a test to mean anything: itself, or a throw that names it. */
export const mustBe = <Value>(value: Value | undefined, named: ShownWords) => {
  if (value === undefined) throw new Error(`there's no ${named}`);
  return value;
};
