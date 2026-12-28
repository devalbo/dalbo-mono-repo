import { type CommandName, type DurationMs, durationMsSchema } from "dalbo-facts";
import { CATALOG } from "#src/catalog/catalog.ts";
import { USUAL } from "#src/catalog/commands/longest.ts";
import { looksAgainIn } from "#src/recording/trouble/looksAgainIn.ts";
import {
  type Longest,
  longestSchema,
  type Moment,
  type Stretch,
} from "#src/recording/trouble/trouble.contract.ts";
import { ownTime, type WentThrough, wentThrough } from "./cameTo.ts";
import type { Watched } from "./ending.ts";
import { gathering } from "./gathering.ts";
import type { CameTo, TroublePorts } from "./troublePorts.ts";
import { type AsItEnds, toldEarly, toldLast } from "./telling.ts";

/** One run's watch: what's seen of it, its timer, and what's told as it ends (slice-033d, Design 7). */

const usual = longestSchema.parse(USUAL);

const longestOf = (command: CommandName): Longest =>
  CATALOG.commands.find(({ id }) => id === command)?.longest ?? usual;

/** While a lock's waited for, none of its own time goes by, so there's no use in looking sooner: whoever waits looks at who has it four times as seldom. */
const WHILE_WAITING_MS = durationMsSchema.parse(50);

/** What's seen of a run so far. */
interface Seen {
  readonly longest: Longest;
  readonly went: () => WentThrough;
  /** Its own time. */
  readonly own: () => DurationMs;
  readonly ended: () => void;
}

/** What's come to it, and what of it is still going: begun since it began, as what's older is of the command it's run in. */
const withGoing = (came: CameTo, began: Moment, { going }: Pick<TroublePorts, "going">): CameTo => {
  const { holds, steps } = going();
  const its = <Each extends Stretch>(all: readonly Each[]): readonly Each[] =>
    all.filter(({ from }) => from >= began);
  return {
    waits: came.waits,
    holds: [...came.holds, ...its(holds)],
    steps: [...came.steps, ...its(steps)],
  };
};

const seenOf = ({ ports, command }: Watched): Seen => {
  const came = gathering(ports);
  const began = ports.moment();
  const limits = ports.limits(longestOf(command));
  const whole = () => ({ from: began, to: ports.moment() });
  return {
    longest: limits.longest,
    went: () =>
      wentThrough(whole(), withGoing(came.soFar(), began, ports), {
        limits,
        waitingFrom: ports.waitingFrom(),
      }),
    own: () => ownTime(whole(), came.soFar(), ports.waitingFrom()),
    ended: came.ended,
  };
};

/** Looks at its own time as that's due, and calls `past` once it's gone over; gives what stops it. */
const timed = (
  { after, waitingFrom }: Watched["ports"],
  { longest, own }: Pick<Seen, "longest" | "own">,
  past: () => void,
): (() => void) => {
  const stops: (() => void)[] = [];
  const look = (): void => {
    const next = looksAgainIn(longest, own());
    if (next === null) {
      past();
      return;
    }
    const soon = waitingFrom() !== null && next < WHILE_WAITING_MS;
    stops.splice(0, 1, after(soon ? WHILE_WAITING_MS : next, look));
  };
  if (longest.is === "ms") look();
  return () => {
    for (const stop of stops) stop();
  };
};

/** Watched from now: gives what's called as it ends, which tells of it once, however often it's called. */
export const watchOf = (watched: Watched): ((how: AsItEnds) => Promise<void>) => {
  const seen = seenOf(watched);
  const early: ReturnType<typeof toldEarly>[] = [];
  const over = new Set<Watched>();
  const stop = timed(watched.ports, seen, () => {
    early.push(toldEarly(watched, seen.went()));
  });
  return async (how) => {
    if (over.has(watched)) return;
    over.add(watched);
    stop();
    const went = seen.went();
    seen.ended();
    const [told] = await Promise.all(early);
    await toldLast(watched, went, { ...how, early: told });
  };
};
