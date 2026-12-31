import type { Answer, Answered, Failed } from "dalbo-version-control";

/** Answers made of git's own (slice-057o): what couldn't be answered is handed on as it is, and never made into one. Pure. */

export const answered = <Value>(answer: Value): Answered<Value> => ({ is: "answered", answer });

/** What `ask` gives for an answer, where there's one. */
export const onward = <Value, Next>(
  came: Answer<Value>,
  ask: (answer: Value) => Next,
): Next | Failed => (came.is === "answered" ? ask(came.answer) : came);

/** An answer read as what it says. */
export const readAs = <Value, Read>(
  came: Answer<Value>,
  read: (answer: Value) => Read,
): Answer<Read> => onward(came, (answer) => answered(read(answer)));

/** All of them, or the first that failed. */
export const allOf = <Value>(came: readonly Answer<Value>[]): Answer<readonly Value[]> => {
  const all: Value[] = [];
  for (const each of came) {
    if (each.is === "failed") return each;
    all.push(each.answer);
  }
  return answered(all);
};
