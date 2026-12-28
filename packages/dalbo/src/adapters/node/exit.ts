import { type ShownWords, shownWords } from "dalbo-brands";
import { type ExitCode, exitCodeSchema } from "dalbo-facts";
import { inspect } from "node:util";

/** The exit of a run that threw: 2, dalbo couldn't do what was asked. */
const CRASHED = exitCodeSchema.parse(2);

/**
 * `run`'s exit code, and 2 when it throws, what it threw printed whole, its stack and causes too, as
 * it's a bug to be read (slice-033, Design 6). Node's own exit for a throw is 1, which is
 * `poll --exit-code`'s "something to do", so a crash was taken for news.
 */
export const exitOf = async (
  run: () => Promise<ExitCode>,
  printError: (words: ShownWords) => void,
): Promise<ExitCode> => {
  try {
    return await run();
  } catch (error) {
    printError(shownWords(inspect(error)));
    return CRASHED;
  }
};
