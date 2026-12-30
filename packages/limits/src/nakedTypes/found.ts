import { type ShownWords, shownWords } from "dalbo-brands";
import { ruleFound } from "#src/reading/ruleOutput.ts";
import { type NakedIn, nakedTypeSchema } from "./naked.contract.ts";

/** What the lint found by the rule in nakedTypesPlugin.ts, or why it can't be believed (slice-038b, Design 4). */

const WORD = /^a naked (?<word>string|number):/u;

const wordIn = (said: ReturnType<ShownWords["trim"]>) => WORD.exec(said)?.groups?.word;

export const nakedIn: NakedIn = (printed, held) =>
  ruleFound(
    printed,
    held.map(({ file }) => file),
    {
      checker: shownWords("naked-types"),
      rule: shownWords("brands(no-naked-types)"),
      beside: [],
      readAs: (at, said) => {
        const { data } = nakedTypeSchema.safeParse({ ...at, word: wordIn(said) });
        return data === undefined ? null : [data];
      },
    },
  );
