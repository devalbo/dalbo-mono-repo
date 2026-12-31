import assert from "node:assert/strict";
import { shownWords, type ShownWords } from "dalbo-brands";
import type { Answered, AnswerAt, CommitUnknown, Failed } from "#src/answers.contract.ts";

/** What a stand-in for version control says, and what came of a question that a test knows the end of (slice-057o). */

/** It answers so. */
export const answers = <Value>(answer: Value): Promise<Answered<Value>> =>
  Promise.resolve({ is: "answered", answer });

/** It fails, in these words. */
export const failsBy = (said: Parameters<typeof shownWords>[0]): Promise<Failed> =>
  Promise.resolve({ is: "failed", said: shownWords(said) });

/** The answer; a question that has none fails the test, by git's words. */
export const valueOf = async <Value>(
  asked: Promise<AnswerAt<Value>>,
): Promise<Answered<Value>["answer"]> => {
  const came = await asked;
  assert.ok(came.is === "answered", `it has no answer: ${JSON.stringify(came)}`);
  return came.answer;
};

/** Git's words for why it has none; null where it has one, or the commit isn't known. */
export const failureOf = async (
  asked: Promise<Pick<Answered<null>, "is"> | CommitUnknown | Failed>,
): Promise<ShownWords | null> => {
  const came = await asked;
  return came.is === "failed" ? came.said : null;
};
