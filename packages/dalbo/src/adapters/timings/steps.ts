import { shownWords } from "dalbo-brands";
import { momentSchema, type StepDone } from "#src/recording/trouble/trouble.contract.ts";
import {
  added,
  type Clock,
  label,
  type LabelGiven,
  type TimingLabel,
  type Totals,
} from "./totals.ts";

/** Each step timed as it's done, and which one it was done in (slice-033d, Design 4). */

/** How much a step went through: rows or files, or null where there's nothing to count. */
type Through = StepDone["through"];

/** Runs `work`, its time added under `what`, and what it went through by what it gave, where that can be counted. */
export type Time = <R>(
  what: LabelGiven,
  work: () => Promise<R>,
  through?: (gave: R) => Through,
) => Promise<R>;

/** Rows, for how many there are. */
interface Rows {
  readonly length: NonNullable<Through>;
}

/** How steps are timed, and those done. */
export interface Steps {
  readonly time: Time;
  /** `time`, of what goes through these rows. */
  readonly timeOver: <R>(what: LabelGiven, rows: Rows, work: () => Promise<R>) => Promise<R>;
  /** `body`, each step begun while it runs said to be done in `what`: Evolu's write in SQLite's, which is held round it. */
  readonly within: <R>(what: LabelGiven, body: () => Promise<R>) => Promise<R>;
  /** Each step done since this was last asked. */
  readonly take: () => readonly StepDone[];
  /** Each step begun and not ended, up to now. */
  readonly going: () => readonly StepDone[];
}

/** A step as it begins. */
type Begun = Pick<StepDone, "step" | "inside" | "from">;

/** Every step begun: those going, and those done. */
interface Kept extends Pick<Steps, "take" | "going"> {
  /** What's called with how it ended. */
  readonly begins: (its: Begun) => (how: Pick<StepDone, "through" | "to">) => void;
}

const keptBy = (clock: Clock): Kept => {
  const done: StepDone[] = [];
  const going = new Set<Begun>();
  return {
    begins: (its) => {
      going.add(its);
      return (how) => {
        going.delete(its);
        done.push({ ...its, ended: true, ...how });
      };
    },
    take: () => done.splice(0),
    going: () => {
      const to = momentSchema.parse(clock());
      return [...going].map((its) => ({ ...its, ended: false, through: null, to }));
    },
  };
};

/** Steps timed by `clock`, their times added to `totals` too. */
export const stepsInto = (clock: Clock, totals: Totals): Steps => {
  const { begins, take, going } = keptBy(clock);
  /** Those that others are being done in, the nearest last. */
  const under: TimingLabel[] = [];
  /** A step begun: what's called with what it went through as it ends. */
  const begun = (step: TimingLabel): ((through: Through) => void) => {
    const inside = under.at(-1);
    const from = clock();
    const ends = begins({
      step: shownWords(step),
      inside: inside === undefined ? null : shownWords(inside),
      from: momentSchema.parse(from),
    });
    return (through) => {
      const to = clock();
      added(totals, step, to - from);
      ends({ through, to: momentSchema.parse(to) });
    };
  };
  const time: Time = async (what, work, through) => {
    const ended = begun(label(what));
    try {
      const gave = await work();
      ended(through?.(gave) ?? null);
      return gave;
    } catch (error) {
      ended(null);
      throw error;
    }
  };
  return {
    time,
    timeOver: (what, rows, work) => time(what, work, () => rows.length),
    within: async (what, body) => {
      const step = label(what);
      under.push(step);
      try {
        return await body();
      } finally {
        under.splice(under.lastIndexOf(step), 1);
      }
    },
    take,
    going,
  };
};
