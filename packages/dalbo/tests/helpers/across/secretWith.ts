import type { ToolArg } from "#src/adapters/ports.ts";
import { type Secret, SECRETS } from "./secrets.ts";

/** The secret of cl-rv1's list that `word` is typed for. */
export const secretWith = (word: ToolArg): Secret => {
  const found = SECRETS.find(({ words }) => words.includes(word));
  if (found === undefined) throw new Error(`${word} isn't on the list`);
  return found;
};
