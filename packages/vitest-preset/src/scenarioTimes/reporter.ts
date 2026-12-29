import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { type DeepReadonly, type ShownWords, shownWords } from "dalbo-brands";
import type { Reporter } from "vitest/node";
import { type FileAsked, isWhole, type OfVitest } from "./everyScenario.ts";
import { keptText } from "./keptText.ts";
import { type LandingTimes, workersSchema } from "./scenarioTimes.contract.ts";
import { type FeatureRan, type RanAt, type ReadBy, type TimesPath, timesOf } from "./timesOf.ts";

/** Every scenario's times, brought from the processes they ran in by Vitest, and written as the run ends (slice-031i, Design 6). */

type Commit = LandingTimes["commit"];
type RanWith = LandingTimes["ranWith"];
/** What a run's times are made by. */
export interface TimesRun extends ReadBy {
  readonly file: TimesPath;
  /** The commit the files are, or null where any isn't committed, or git can't say. */
  readonly commitNow: () => Promise<Commit | null>;
  /** The computer's load over the last minute. */
  readonly loadNow: () => RanWith["loadAsItBegan"];
  readonly say: (line: ShownWords) => void;
}
const NONE_KEPT = "no scenario's times are kept";
const NOT_ONE_COMMITS = shownWords(
  `${NONE_KEPT}: the files weren't one commit's from the run's beginning to its end`,
);
const NOT_WHOLE = shownWords(`${NONE_KEPT}: only some of the scenarios were asked for`);
const STOPPED = shownWords(`${NONE_KEPT}: the run was stopped before its end`);

/** What Vitest calls of a reporter, as far as this one hears it. */
interface TimesReporter {
  readonly onInit: (vitest: Readonly<OfVitest>) => void;
  readonly onTestRunStart: (features: readonly FileAsked[]) => Promise<void>;
  readonly onTestRunEnd: (
    features: Iterable<FeatureRan>,
    errors: DeepReadonly<Parameters<EndHeard>[1]>,
    why: Parameters<EndHeard>[2],
  ) => Promise<void>;
}
type EndHeard = NonNullable<Reporter["onTestRunEnd"]>;

/** What a run is held to as it ends, and how busy the computer was as it began. */
interface Began {
  readonly vitest: OfVitest;
  readonly commit: Commit | null;
  readonly load: RanWith["loadAsItBegan"];
}

/** What a run came to, and how it ended. */
interface Ended {
  readonly features: readonly FeatureRan[];
  readonly why: Parameters<EndHeard>[2];
}

/** A run's times written, with how busy the computer was: beside their place, and put there whole. */
const written = (run: TimesRun, ran: RanAt, features: readonly FeatureRan[]): void => {
  mkdirSync(dirname(run.file), { recursive: true });
  const writing = `${run.file}.writing`;
  writeFileSync(writing, keptText(timesOf(run, ran, features)));
  renameSync(writing, run.file);
};

/** `body`, and where it throws, that no times are kept, and why: Vitest fails a run whose reporter throws, and no time is worth that (cl-vk7/910#1). */
const neverThrown = async (say: TimesRun["say"], body: () => Promise<void>): Promise<void> => {
  try {
    await body();
  } catch (error) {
    say(shownWords(`${NONE_KEPT}: ${String(error)}`));
  }
};

/** A run begins: the last whole one's times put away; null, said why, where this one won't have any. */
const beginning = async (
  run: TimesRun,
  vitest: OfVitest,
  features: readonly FileAsked[],
): Promise<Began | null> => {
  const whole = await isWhole(vitest, features);
  if (!whole) {
    run.say(NOT_WHOLE);
    return null;
  }
  rmSync(run.file, { force: true });
  const commit = await run.commitNow();
  return { vitest, commit, load: run.loadNow() };
};

/** A run that has ended: its times written, or why not said. */
const ending = async (
  run: TimesRun,
  { vitest, commit, load }: Began,
  { features, why }: Ended,
): Promise<void> => {
  if (why === "interrupted") {
    run.say(STOPPED);
    return;
  }
  const now = await run.commitNow();
  if (now === null || now !== commit) {
    run.say(NOT_ONE_COMMITS);
    return;
  }
  const loads = { loadAsItBegan: load, loadAsItEnded: run.loadNow() };
  const workers = workersSchema.parse(vitest.config.maxWorkers);
  written(run, { commit: now, ranWith: { ...loads, workers } }, features);
};

/**
 * The last whole run's times are put away as another begins, so two are never mixed. They're the commit's alone, and every scenario's: a run whose files
 * weren't committed as it began, or weren't the same commit's as it ended, one of some of the scenarios, and one that was stopped, each writes none, and says so.
 */
export const scenarioTimesReporter = (run: TimesRun): TimesReporter => {
  const vitests: OfVitest[] = [];
  const began: Began[] = [];
  return {
    onInit: (vitest) => {
      vitests.splice(0, vitests.length, vitest);
    },
    onTestRunStart: (features) =>
      neverThrown(run.say, async () => {
        began.splice(0);
        for (const vitest of vitests) {
          const first = await beginning(run, vitest, features);
          if (first !== null) began.push(first);
        }
      }),
    onTestRunEnd: (features, _errors, why) =>
      neverThrown(run.say, async () => {
        // None, where it has said why already, as it began.
        for (const first of began) await ending(run, first, { features: [...features], why });
      }),
  };
};
