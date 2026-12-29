import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { TestContext } from "vitest";
import { z } from "zod";
import { keptText } from "./keptText.ts";
import type { LandingTimes } from "./scenarioTimes.contract.ts";
import { type FeatureRan, type ReadBy, type TimesPath, timesOf } from "./timesOf.ts";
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
/** What a run's times are made by. */
export interface TimesRun extends ReadBy {
  readonly file: TimesPath;
  /** The commit the files are, or null where any isn't committed, or git can't say. */
  readonly commitNow: () => Promise<Commit | null>;
  readonly say: (line: ShownWords) => void;
}
const NOT_KEPT = shownWords(
  "no scenario's times are kept: the files weren't one commit's from the run's beginning to its end",
);

/** What Vitest calls of a reporter, as far as this one hears it. */
interface TimesReporter {
  readonly onTestRunStart: () => Promise<void>;
  readonly onTestRunEnd: (features: Iterable<FeatureRan>) => Promise<void>;
}

/**
 * The last run's times are put away as one begins, so two are never mixed. They're the commit's alone: a run whose files weren't committed as
 * it began, or weren't the same commit's as it ended, writes none, and says so.
 */
export const scenarioTimesReporter = (run: TimesRun): TimesReporter => {
  const began: (Commit | null)[] = [];
  return {
    onTestRunStart: async () => {
      rmSync(run.file, { force: true });
      const commit = await run.commitNow();
      began.splice(0, began.length, commit);
    },
    onTestRunEnd: async (features) => {
      const commit = await run.commitNow();
      if (commit === null || commit !== began[0]) {
        run.say(NOT_KEPT);
        return;
      }
      mkdirSync(dirname(run.file), { recursive: true });
      writeFileSync(run.file, keptText(timesOf(run, commit, [...features])));
    },
  };
};
