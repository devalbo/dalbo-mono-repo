import type { ShownWords } from "dalbo-brands";
import type { StoreType } from "dalbo-facts";
import { type Answer, answerSchema, type Ask } from "#src/adapters/ports.ts";

/** What's answered, in order. */
type Given = readonly (StoreType | "docs/record")[] | undefined;
/** Where each question is kept. */
interface Asking {
  readonly asked: { readonly question: ShownWords; readonly choices: readonly ShownWords[] }[];
}

/** The person asked: answering what's given, in order; given none, there's no terminal. */
export const fakeAsk = (given: Given, layout: Asking): Ask => {
  const answers = [...(given ?? [])];
  return {
    inTerminal: given !== undefined,
    text: (question): Promise<Answer> => {
      layout.asked.push({ question, choices: [] });
      return Promise.resolve(answerSchema.parse(answers.shift()));
    },
    choose: (question, choices) => {
      layout.asked.push({ question, choices: choices.map((choice) => choice.words) });
      const wanted = answers.shift();
      const answer = choices.find((choice) => choice.value === wanted);
      return answer === undefined
        ? Promise.reject(new Error("the fake was asked, and given no answer it offers"))
        : Promise.resolve(answer.value);
    },
  };
};
