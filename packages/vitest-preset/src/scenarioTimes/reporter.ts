import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { TestContext } from "vitest";
import type { Vitest } from "vitest/node";
import { z } from "zod";
import { keptText } from "./keptText.ts";
import { type LandingTimes, workersSchema } from "./scenarioTimes.contract.ts";
import { type FeatureRan, type RanAt, type ReadBy, type TimesPath, timesOf } from "./timesOf.ts";
import type { ScenarioSaid } from "./watched.ts";

/** Every scenario's times, brought from the processes they ran in by Vitest, and written as the run ends (slice-031i, Design 6). */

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
const NOT_KEPT = shownWords(
  "no scenario's times are kept: the files weren't one commit's from the run's beginning to its end",
);

/** What this looks at of Vitest itself. */
interface OfVitest {
  readonly config: Readonly<Pick<Vitest["config"], "maxWorkers">>;
}
/** What Vitest calls of a reporter, as far as this one hears it. */
interface TimesReporter {
  readonly onInit: (vitest: OfVitest) => void;
  readonly onTestRunStart: () => Promise<void>;
  readonly onTestRunEnd: (features: Iterable<FeatureRan>) => Promise<void>;
}

/** What a run is held to as it ends, and how busy the computer was as it began. */
interface Began {
  readonly commit: Commit | null;
  readonly load: RanWith["loadAsItBegan"];
}

/** A run's times written, with how busy the computer was. */
const written = (run: TimesRun, ran: RanAt, features: readonly FeatureRan[]): void => {
  mkdirSync(dirname(run.file), { recursive: true });
  writeFileSync(run.file, keptText(timesOf(run, ran, features)));
};

/**
 * The last run's times are put away as one begins, so two are never mixed. They're the commit's alone: a run whose files weren't committed as
 * it began, or weren't the same commit's as it ended, writes none, and says so.
 */
export const scenarioTimesReporter = (run: TimesRun): TimesReporter => {
  const began: Began[] = [];
  const workers: RanWith["workers"][] = [];
  return {
    onInit: ({ config }) => {
      workers.splice(0, workers.length, workersSchema.parse(config.maxWorkers));
    },
    onTestRunStart: async () => {
      rmSync(run.file, { force: true });
      const commit = await run.commitNow();
      began.splice(0, began.length, { commit, load: run.loadNow() });
    },
    onTestRunEnd: async (features) => {
      const commit = await run.commitNow();
      if (commit === null || commit !== began[0]?.commit) {
        run.say(NOT_KEPT);
        return;
      }
      const loads = { loadAsItBegan: began[0].load, loadAsItEnded: run.loadNow() };
      const ranWith = { ...loads, workers: workersSchema.parse(workers[0]) };
      written(run, { commit, ranWith }, [...features]);
    },
  };
};
