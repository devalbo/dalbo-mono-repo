import type { Inferred } from "dalbo-brands";
import { type partMsSchema, scenarioTimedSchema } from "./scenarioTimes.contract.ts";
import { type Between, type CommandSaid, type Started, stretchOf } from "./stretchOf.ts";

/** A scenario watched as it runs, in its own process: its steps, and the programs they start (slice-031i, Design 4). */

/** A scenario's times, before it's known which it is. */
export const stretchesSchema = scenarioTimedSchema.omit({
  feature: true,
  scenario: true,
  ranIn: true,
});
export type Stretches = Inferred<typeof stretchesSchema>;

type Moment = Inferred<typeof partMsSchema>;
/** A step or a program that has begun, and may not have ended. */
interface Going {
  readonly from: Moment;
  readonly to: Moment | null;
}
interface Step extends Going {
  readonly isWhen: boolean;
}
interface Program extends Going {
  readonly said: CommandSaid | null;
}

/** What a program said of itself, given the times it was started and gone. */
export type SaidOf = (its: Between) => CommandSaid | null;
export interface ScenarioWatched {
  /** A step begins; what's given is called as it ends. */
  readonly step: (isWhen: Step["isWhen"]) => () => void;
  /** A program is started; what's given is called as it's gone. */
  readonly program: () => (said: SaidOf) => void;
  /** Its clearing away is over, and what it left is looked at. */
  readonly looks: () => void;
  readonly ends: () => Stretches;
}

/** One that hasn't ended, as a program killed with its scenario, goes on to `end`. */
const upTo = (end: Moment, { from, to }: Going): Between => ({ from, to: to ?? end });

/** What a scenario did, all of it over at `ended`; what it left was looked at from `looks`. */
interface Watched {
  readonly began: Moment;
  readonly looks: Moment;
  readonly ended: Moment;
  readonly steps: readonly Step[];
  readonly programs: readonly Program[];
}

const stretchesOf = ({ began, looks, ended, steps, programs }: Watched): Stretches => {
  const done = steps.map((step) => ({ ...upTo(looks, step), isWhen: step.isWhen }));
  const started: readonly Started[] = programs.map((program) => ({
    ...upTo(ended, program),
    said: program.said,
  }));
  const last = done.at(-1)?.to ?? began;
  const when = done.find(({ isWhen }) => isWhen)?.from ?? last;
  // What's done before the first step is the scenario's own too: its world made, and its hooks.
  const own = [{ from: began, to: done[0]?.from ?? began }, ...done];
  const of = (from: Moment, to: Moment, by: readonly Between[]) =>
    stretchOf({ from, to }, started, by);
  return {
    heldOnPurpose: started.some((one) => done.some(({ from }) => from > one.from && from < one.to)),
    settingUp: of(began, when, own),
    tested: of(when, last, own),
    clearingAway: of(last, looks, [{ from: last, to: looks }]),
    lookedAt: of(looks, ended, [{ from: looks, to: ended }]),
  };
};

/** What has begun, in order, each put in place of itself as it ends. */
const begunInOrder = <T extends Going>() => {
  const all = new Map<symbol, T>();
  return {
    begins: (its: T): ((ended: T) => void) => {
      const key = Symbol("one that began");
      all.set(key, its);
      return (ended) => {
        all.set(key, ended);
      };
    },
    all: (): readonly T[] => [...all.values()],
  };
};

const programBegun = (
  now: () => Moment,
  begins: (its: Program) => (ended: Program) => void,
): ReturnType<ScenarioWatched["program"]> => {
  const from = now();
  const ends = begins({ from, to: null, said: null });
  return (said) => {
    const to = now();
    ends({ from, to, said: said({ from, to }) });
  };
};

export const scenarioWatched = (now: () => Moment): ScenarioWatched => {
  const began = now();
  const steps = begunInOrder<Step>();
  const programs = begunInOrder<Program>();
  const looked: Moment[] = [];
  return {
    step: (isWhen) => {
      const from = now();
      const ends = steps.begins({ from, to: null, isWhen });
      return () => {
        ends({ from, to: now(), isWhen });
      };
    },
    program: () => programBegun(now, programs.begins),
    looks: () => {
      looked.push(now());
    },
    ends: () => {
      const ended = now();
      const looks = looked[0] ?? ended;
      return stretchesOf({ began, looks, ended, steps: steps.all(), programs: programs.all() });
    },
  };
};
