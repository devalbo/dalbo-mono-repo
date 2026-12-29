import type { Inferred } from "dalbo-brands";
import type { TestContext } from "vitest";
import { z } from "zod";
import { partMsSchema, scenarioTimedSchema } from "./scenarioTimes.contract.ts";
import { type Between, type CommandSaid, type Started, stretchOf } from "./stretchOf.ts";
import { type CommandRun, commandRunSchema, type StepTaken, stepTakenSchema } from "./totals.ts";

/** A scenario watched as it runs, in its own process: its steps, and the programs they start (slice-031i, Design 4). */

/** A scenario's times, before it's known which it is. */
const stretchesSchema = scenarioTimedSchema.omit({
  feature: true,
  scenario: true,
  ranIn: true,
});
type Stretches = Inferred<typeof stretchesSchema>;
/** All that a scenario says of its time as it ends: its stretches, and each command and step in them. */
export const scenarioSaidSchema = z.strictObject({
  stretches: stretchesSchema,
  commands: z.array(commandRunSchema),
  steps: z.array(stepTakenSchema),
});
export type ScenarioSaid = Inferred<typeof scenarioSaidSchema>;

type Moment = Inferred<typeof partMsSchema>;
/** A step or a program that has begun, and may not have ended. */
interface Going {
  readonly from: Moment;
  readonly to: Moment | null;
}
/** A step, as it begins. */
interface StepBegun {
  readonly step: StepTaken["step"];
  readonly isWhen: boolean;
}
interface Step extends Going, StepBegun {}
interface Program extends Going {
  /** Null for one that's no command of dalbo's, as a shell with git in it. */
  readonly command: CommandRun["command"] | null;
  readonly said: CommandSaid | null;
}

/** What a program said of itself, given the times it was started and gone. */
export type SaidOf = (its: Between) => CommandSaid | null;
export interface ScenarioWatched {
  /** A step begins; what's given is called as it ends. */
  readonly step: (its: StepBegun) => () => void;
  /** A program is started; what's given is called as it's gone. */
  readonly program: (command: Program["command"]) => (said: SaidOf) => void;
  /** Its clearing away is over, and what it left is looked at. */
  readonly looks: () => void;
  readonly ends: () => ScenarioSaid;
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

/** When what's tested begins and ends: at its first `When`, or at its end where it has none; and as its last step is over. */
const testedIn = ({ began, looks, steps }: Watched): Between => {
  const last = steps.at(-1);
  const to = last === undefined ? began : upTo(looks, last).to;
  return { from: steps.find(({ isWhen }) => isWhen)?.from ?? to, to };
};

const lasted = ({ from, to }: Between) => partMsSchema.parse(Math.max(0, to - from));
const commandsRun = (watched: Watched): readonly CommandRun[] => {
  const tested = testedIn(watched);
  return watched.programs.flatMap(({ command, ...program }) =>
    command === null
      ? []
      : [
          {
            command,
            ms: lasted(upTo(watched.ended, program)),
            isInSettingUp: program.from < tested.from,
          },
        ],
  );
};
const stepsTaken = ({ looks, steps }: Watched): readonly StepTaken[] =>
  steps.map((its) => ({ step: its.step, ms: lasted(upTo(looks, its)) }));

const stretchesOf = (watched: Watched): Stretches => {
  const { began, looks, ended, steps, programs } = watched;
  const done = steps.map((step) => upTo(looks, step));
  const started: readonly Started[] = programs.map((program) => ({
    ...upTo(ended, program),
    said: program.said,
  }));
  const { from: when, to: last } = testedIn(watched);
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
  command: Program["command"],
): ReturnType<ScenarioWatched["program"]> => {
  const from = now();
  const ends = begins({ command, from, to: null, said: null });
  return (said) => {
    const to = now();
    ends({ command, from, to, said: said({ from, to }) });
  };
};

export const scenarioWatched = (now: () => Moment): ScenarioWatched => {
  const began = now();
  const steps = begunInOrder<Step>();
  const programs = begunInOrder<Program>();
  const looked: Moment[] = [];
  return {
    step: (its) => {
      const from = now();
      const ends = steps.begins({ ...its, from, to: null });
      return () => {
        ends({ ...its, from, to: now() });
      };
    },
    program: (command) => programBegun(now, programs.begins, command),
    looks: () => {
      looked.push(now());
    },
    ends: () => {
      const ended = now();
      const looks = looked[0] ?? ended;
      const watched = { began, looks, ended, steps: steps.all(), programs: programs.all() };
      return {
        stretches: stretchesOf(watched),
        commands: [...commandsRun(watched)],
        steps: [...stepsTaken(watched)],
      };
    },
  };
};

/** What a test's context gives, as far as this looks. */
interface OfATest {
  readonly task: { readonly meta: Readonly<TestContext["task"]["meta"]> };
}
/** Hooks loaded twice each watch for themselves, and one alone hears the steps: refused, or the last to tell would be believed. */
const notToldYetSchema = z.undefined({
  error: "a scenario's times were told twice: are its hooks loaded twice?",
});

/** Where a scenario's time went, put with its test as it ends: Vitest brings it to the reporter. */
export const timesTold = ({ task }: OfATest, scenarioTimes: ScenarioSaid): void => {
  notToldYetSchema.parse(Reflect.get(task.meta, "scenarioTimes"));
  Reflect.set(task.meta, "scenarioTimes", scenarioTimes);
};
