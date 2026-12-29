import { shownWords } from "dalbo-brands";
import { momentSchema, type StepDone } from "#src/recording/trouble/trouble.contract.ts";
import type { StepKind } from "#src/recording/usage/commandTimes.contract.ts";
import { stepTold } from "./ownTimes.ts";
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

/** How steps of one kind are timed. */
export interface Steps {
  readonly time: Time;
  /** `time`, of what goes through these rows. */
  readonly timeOver: <R>(what: LabelGiven, rows: Rows, work: () => Promise<R>) => Promise<R>;
  /** `body`, each step begun while it runs said to be done in `what`: Evolu's write in SQLite's, which is held round it. */
  readonly within: <R>(what: LabelGiven, body: () => Promise<R>) => Promise<R>;
}

/** Every step, whatever its kind: those done, and those going. */
export interface StepsKept {
  /** Steps of a kind, said here so that a label with none can't be written (slice-031i, Design 1). */
  readonly of: (kind: StepKind) => Steps;
  /** Each step done since this was last asked. */
  readonly take: () => readonly StepDone[];
  /** Each step begun and not ended, up to now. */
  readonly going: () => readonly StepDone[];
}

/** A step as it begins. */
type Begun = Pick<StepDone, "step" | "kind" | "inside" | "from">;

/** Every step begun: those going, and those done. */
interface Kept extends Pick<StepsKept, "take" | "going"> {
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
        const step = { ...its, ended: true, ...how };
        done.push(step);
        stepTold(step);
      };
    },
    take: () => done.splice(0),
    going: () => {
      const to = momentSchema.parse(clock());
      return [...going].map((its) => ({ ...its, ended: false, through: null, to }));
    },
  };
};

/** A step begun: what's called with what it went through as it ends. */
type Begins = (kind: StepKind, step: TimingLabel) => (through: Through) => void;

/** Has `step` as the one that others are being done in, till what it gives is called. */
type Under = (step: TimingLabel) => () => void;

/** Steps of `kind`, each begun by `begun`. */
const stepsOfKind = (kind: StepKind, begun: Begins, goesUnder: Under): Steps => {
  const time: Time = async (what, work, through) => {
    const ended = begun(kind, label(what));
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
      const comesOut = goesUnder(step);
      try {
        return await body();
      } finally {
        comesOut();
      }
    },
  };
};

/** Steps timed by `clock`, their times added to `totals` too. */
export const stepsInto = (clock: Clock, totals: Totals): StepsKept => {
  const { begins, take, going } = keptBy(clock);
  /** The nearest last. */
  const under: TimingLabel[] = [];
  const goesUnder: Under = (step) => {
    under.push(step);
    return () => {
      under.splice(under.lastIndexOf(step), 1);
    };
  };
  const begun: Begins = (kind, step) => {
    const inside = under.at(-1);
    const from = clock();
    const ends = begins({
      step: shownWords(step),
      kind,
      inside: inside === undefined ? null : shownWords(inside),
      from: momentSchema.parse(from),
    });
    return (through) => {
      const to = clock();
      added(totals, step, to - from);
      ends({ through, to: momentSchema.parse(to) });
    };
  };
  return { of: (kind) => stepsOfKind(kind, begun, goesUnder), take, going };
};
