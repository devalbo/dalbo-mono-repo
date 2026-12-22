import { inspect } from "node:util";

/** The exit of a run that threw: 2, dalbo couldn't do what was asked. */
const CRASHED = 2;

/**
 * `run`'s exit code, and 2 when it throws, what it threw printed whole, its stack and causes too, as
 * it's a bug to be read (slice-033, Design 6). Node's own exit for a throw is 1, which is
 * `poll --exit-code`'s "something to do", so a crash was taken for news.
 */
export const exitOf = async (
  run: () => Promise<number>,
  printError: (text: string) => void,
): Promise<number> => {
  try {
    return await run();
  } catch (error) {
    printError(inspect(error));
    return CRASHED;
  }
};
