import { type ShownWords, shownWords } from "dalbo-brands";
import { type Counts, countOf } from "#tests/helpers/readThenWrite/told.ts";
import type { StepWord } from "#tests/helpers/owed/words.ts";

/** What a scenario tells another dalbo to do, and what that says back, in words, between two processes or in one (slice-062d). */

/**
 * `write` writes the slices named after it in one write, and `write-with-states` each one's state too. `write-on` writes a slice and its
 * state in one write, each time another, `write-pairs` two slices each time, and `hold` has the store as a write does and writes nothing, each till it's told to `stop`. `write-and-fail` has written them, and then fails before it ends. `rewrite` writes the old rows of an older dalbo's store again. `number` counts the slices and writes one by the next number, so many times over.
 */
export type Does =
  | "write"
  | "write-with-states"
  | "write-states"
  | "write-on"
  | "write-pairs"
  | "write-and-fail"
  | "hold"
  | "rewrite"
  | "stop"
  | "number";
const DOES: readonly Does[] = [
  "write",
  "write-with-states",
  "write-states",
  "write-on",
  "write-pairs",
  "write-and-fail",
  "hold",
  "rewrite",
  "stop",
  "number",
];
/** What it's told, and of what. */
export interface Told {
  readonly does: Does;
  readonly of: readonly StepWord[];
}

/** What it says: ready, once its store is open; made, once it has made one that's on the disk by then; begun, before a thing's tried; each write done of those it goes on with; holding, once it has the store; and how it ended. */
type Says = "ready" | "made" | "begun" | "wrote" | "holding" | "ended" | "refused";
const SAYS: readonly Says[] = ["ready", "made", "begun", "wrote", "holding", "ended", "refused"];
export interface Said {
  readonly is: Says;
  readonly does: Does | null;
  /** What it was refused by, in its own words. */
  readonly why: ShownWords;
}

const BETWEEN = "|";
export const toldInWords = ({ does, of }: Told): ShownWords =>
  shownWords([does, ...of].join(BETWEEN));
export const saidInWords = ({ is, does, why }: Said): ShownWords =>
  shownWords([is, does ?? "", why].join(BETWEEN));

/** One of `all`, or an end to it: the two sides don't speak alike. */
const oneOf = <T extends StepWord>(all: readonly T[], word: StepWord): T => {
  const found = all.find((each) => each === word);
  if (found === undefined) throw new Error(`"${word}" is none of ${all.join(", ")}`);
  return found;
};
export const toldFrom = (words: StepWord): Told => {
  const [does = "", ...of] = words.split(BETWEEN);
  return { does: oneOf(DOES, does), of };
};
export const saidFrom = (words: StepWord): Said => {
  const [is = "", does = "", ...why] = words.split(BETWEEN);
  return {
    is: oneOf(SAYS, is),
    does: does === "" ? null : oneOf(DOES, does),
    why: shownWords(why.join(BETWEEN)),
  };
};

/** So many of a thing. */
export type Many = Counts;
export const oneMore = (many: Many): Many => countOf(Array.from({ length: many + 1 }, () => null));
export const manyOf = (things: readonly Said[]): Many => countOf(things.map(() => null));
