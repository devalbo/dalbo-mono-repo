import type { CameTo, TroublePorts } from "./troublePorts.ts";

/** Each command's own waits, holds and steps, where one is run inside another, as a line of `dalbo cmd` is (slice-033d, Design 2). */

/** One command's, till it ends. */
interface Gathering {
  /** All that's come to it so far. */
  readonly soFar: () => CameTo;
  readonly ended: () => void;
}

/** Those going now, the innermost last: whatever's told is that one's. */
const OPEN: CameTo[][] = [];

export const gathering = ({ since }: Pick<TroublePorts, "since">): Gathering => {
  const settle = (): void => {
    const came = since();
    OPEN.at(-1)?.push(came);
  };
  settle();
  const own: CameTo[] = [];
  OPEN.push(own);
  return {
    soFar: () => {
      settle();
      return {
        waits: own.flatMap(({ waits }) => waits),
        holds: own.flatMap(({ holds }) => holds),
        steps: own.flatMap(({ steps }) => steps),
      };
    },
    ended: () => {
      settle();
      OPEN.splice(OPEN.lastIndexOf(own), 1);
    },
  };
};
