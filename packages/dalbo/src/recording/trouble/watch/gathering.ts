import type { Hold } from "#src/recording/trouble/trouble.contract.ts";
import { wentOn } from "#src/recording/trouble/held.ts";
import type { CameTo, TroublePorts } from "./troublePorts.ts";

/** Each command's own waits, holds and steps, where one is run inside another, as a line of `dalbo cmd` is (slice-033d, Design 2). */

/** One command's, till it ends. */
interface Gathering {
  /** All that's come to it so far. */
  readonly soFar: () => CameTo;
  /** The same, and what came to each command run in it: its time went on theirs too (slice-033d3). */
  readonly withThoseInIt: () => CameTo;
  readonly ended: () => void;
}

/** All of them as one. */
export const cameTogether = (came: readonly CameTo[]): CameTo => ({
  waits: came.flatMap(({ waits }) => waits),
  holds: came.flatMap(({ holds }) => holds),
  steps: came.flatMap(({ steps }) => steps),
});

/** What's come since it was last asked, and every hold there's been. */
export interface HoldsKept extends Pick<TroublePorts, "since"> {
  readonly holds: () => readonly Hold[];
}

/** `since`, and every hold of the process so far, whoever has asked for what's come. */
export const keptSince = (since: TroublePorts["since"]): HoldsKept => {
  const came: CameTo[] = [];
  const asked = (): CameTo => {
    const next = since();
    came.push(next);
    return next;
  };
  return {
    since: asked,
    holds: () => {
      asked();
      const all = cameTogether(came);
      return wentOn(all, all.steps, []).holds;
    },
  };
};

/** One going now: what tells it what's come to itself, and to one run in it, as that ends; its own, and all of it. */
interface Open {
  readonly ownCame: (came: CameTo) => void;
  readonly cameInIt: (came: CameTo) => void;
  readonly own: () => CameTo;
  readonly all: () => CameTo;
}

const opened = (): Open => {
  const own: CameTo[] = [];
  const inIt: CameTo[] = [];
  return {
    ownCame: (came) => {
      own.push(came);
    },
    cameInIt: (came) => {
      inIt.push(came);
    },
    own: () => cameTogether(own),
    all: () => cameTogether([...own, ...inIt]),
  };
};

/** Those going now, the innermost last: whatever's told is that one's. */
const OPEN: Open[] = [];

export const gathering = ({ since }: Pick<TroublePorts, "since">): Gathering => {
  const settle = (): void => {
    const came = since();
    OPEN.at(-1)?.ownCame(came);
  };
  settle();
  const its = opened();
  OPEN.push(its);
  return {
    soFar: () => {
      settle();
      return its.own();
    },
    withThoseInIt: () => {
      settle();
      return its.all();
    },
    ended: () => {
      settle();
      OPEN.splice(OPEN.lastIndexOf(its), 1);
      OPEN.at(-1)?.cameInIt(its.all());
    },
  };
};
