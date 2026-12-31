import { loadavg } from "node:os";
import { join } from "node:path";
import {
  featureTags,
  loadSchema,
  packageRootSchema,
  type ParseGherkin,
  settingsOf,
  scenarioTimesReporter,
  setupFilesWith,
  tagsOfFeatures,
  testReportOf,
  testRunOf,
  timesPathSchema,
  withWorkers,
} from "dalbo-vitest-preset";
import { commitWholeAt } from "dalbo-vitest-preset/commit-whole";
import { parseGherkin, quickpickle } from "quickpickle";
import type { TestProjectInlineConfiguration } from "vitest/config";
import {
  SCENARIO_PROJECTS,
  scenarioNotForThisRun,
} from "#tests/helpers/sets/which/notForThisRun.ts";

/**
 * The commands' contracts, the scenarios, run on the real binary (slice-002a3), a set for each
 * store, `kind` (slice-003a1, Design 1): its project named for the store it runs on, so a failure
 * says which (`scenarios-on-…`, `features-…` until slice-003a2a; devalbo: "use the store-based names"). No
 * coverage: only unit tests count toward it (slice-014). What a tag stops from running is in its
 * list of tags (slice-031f): what's `blocked-by:` anything, which none is today,
 * and `test-phase:by-hand`. Which sets a scenario runs on, by `store-setup:` and the run, is
 * `setsFor`'s to say and the steps' to hold, as the projects share one transform of each feature, so one list; and one
 * that leaves itself out where `setsFor` has it done fails its run (slice-040b).
 */
const RUN = testRunOf();
/** `scenarios-whole`, run by its task with no `DALBO_TEST_RUN`, would be an ordinary check under another name. */
if (process.env["DALBO_SCENARIOS"] === "whole" && (RUN === "check" || RUN === "quick")) {
  throw new Error(
    "the whole scenarios are run with DALBO_TEST_RUN, whole or daily: pnpm check:all",
  );
}

/** Each kind of run has a report of its own, so none writes over another's. */
const REPORT: Readonly<Record<typeof RUN, Parameters<typeof testReportOf>[0]>> = {
  quick: "scenarios-quick",
  check: "scenarios",
  whole: "scenarios-whole",
  daily: "scenarios-whole",
};

const FEATURES = join(import.meta.dirname, "..", "..", "docs", "dalbo", "features");
/** Given to the preset, which hasn't quickpickle. Its second word is whether the text is Markdown. */
const parse = (text: Parameters<ParseGherkin>[0]) => parseGherkin(text, false);
const TAGS = tagsOfFeatures(FEATURES, parse);

/** Every file of steps, for each set. */
const STEP_FILES = setupFilesWith([
  "tests/integration/steps/steps.ts",
  "tests/integration/steps/storeSteps.ts",
  "tests/integration/steps/storeVersions/storeVersionSteps.ts",
  "tests/integration/steps/storeVersions/whole/wholeThens.ts",
  "tests/integration/steps/storeVersions/whole/linesSaid.ts",
  "tests/integration/steps/storeVersions/whole/migrateStoppedSteps.ts",
  "tests/integration/steps/storeVersions/whole/olderSteps.ts",
  "tests/integration/steps/storeVersions/whole/goneSteps.ts",
  "tests/integration/steps/storeVersions/ownListSteps.ts",
  "tests/integration/steps/storeVersions/keptRewriteSteps.ts",
  "tests/integration/steps/jsonStoreSteps.ts",
  "tests/integration/steps/sliks/oldRowsSteps.ts",
  "tests/integration/steps/secretsScan/secretsScanBuildSteps.ts",
  "tests/integration/steps/secretsScan/secretsScanPutSteps.ts",
  "tests/integration/steps/secretsScan/secretsScanLinkSteps.ts",
  "tests/integration/steps/secretsScan/secretsScanSteps.ts",
  "tests/integration/steps/secretsScan/secretsScanSaid.ts",
  "tests/integration/steps/commitMsgSteps.ts",
  "tests/integration/steps/records/locksSteps.ts",
  "tests/integration/steps/records/conflictsSteps.ts",
  "tests/integration/steps/records/questionsSteps.ts",
  "tests/integration/steps/records/checksNow/checksNowSteps.ts",
  "tests/integration/steps/records/checkpointSteps.ts",
  "tests/integration/steps/records/configSteps.ts",
  "tests/integration/steps/records/starts/startSteps.ts",
  "tests/integration/steps/records/starts/branchSteps.ts",
  "tests/integration/steps/records/starts/otherMachine.ts",
  "tests/integration/steps/records/starts/startThens.ts",
  "tests/integration/steps/records/checks/beforeSteps.ts",
  "tests/integration/steps/records/checks/commandSteps.ts",
  "tests/integration/steps/records/checks/keptThens.ts",
  "tests/integration/steps/records/checks/listedThens.ts",
  "tests/integration/steps/records/checks/repoSteps.ts",
  "tests/integration/steps/records/checks/startedThens.ts",
  "tests/integration/steps/records/checks/storeSteps.ts",
  "tests/integration/steps/sliks/sliksSteps.ts",
  "tests/integration/steps/sliks/pagesSteps.ts",
  "tests/integration/steps/sliks/migrateSteps.ts",
  "tests/integration/steps/sliks/exportSteps.ts",
  "tests/integration/steps/sliks/txSteps.ts",
  "tests/integration/steps/sliks/atTimeSteps.ts",
  "tests/integration/steps/sliks/pollHookSteps.ts",
  "tests/integration/steps/sliks/contractSteps.ts",
  "tests/integration/steps/sliks/flagSteps.ts",
  "tests/integration/steps/storeHeld/heldSteps.ts",
  "tests/integration/steps/storeHeld/namedSteps.ts",
  "tests/integration/steps/storeHeld/logSpoiledSteps.ts",
  "tests/integration/steps/storeHeld/troubleSteps.ts",
  "tests/integration/steps/storeHeld/faults/evoluFaultSteps.ts",
  "tests/integration/steps/storeHeld/faults/faultSteps.ts",
  "tests/integration/steps/storeHeld/freshSteps.ts",
  "tests/integration/steps/storeHeld/makingSteps.ts",
  "tests/integration/steps/storeHeld/atOnceSteps.ts",
  "tests/integration/steps/storeHeld/faults/unwritableSteps.ts",
  "tests/integration/steps/storeHeld/stopped/stoppedSteps.ts",
  "tests/integration/steps/storeHeld/stopped/noteSteps.ts",
  "tests/integration/steps/storeHeld/stopped/saidSteps.ts",
  "tests/integration/steps/storeHeld/stopped/killedSteps.ts",
  "tests/integration/steps/failed/failedSteps.ts",
]);

const featureSet = (kind: keyof typeof SCENARIO_PROJECTS): TestProjectInlineConfiguration => ({
  plugins: [quickpickle({ stepTimeout: 60_000 }), featureTags(parse)],
  test: {
    name: SCENARIO_PROJECTS[kind],
    tags: TAGS,
    include: ["../../docs/dalbo/features/**/*.feature"],
    // Each by a command of its own, and each daily, alone: `pnpm stress` (slice-031e) and `pnpm e2e` (slice-078).
    exclude: ["../../docs/dalbo/features/{e2e,stress}/**"],
    setupFiles: STEP_FILES,
    env: { DALBO_FEATURE_STORE: kind },
    testTimeout: 120_000,
  },
});

const ROOT = packageRootSchema.parse(import.meta.dirname);
const REPO = timesPathSchema.parse(join(ROOT, "..", ".."));
const TIMES_FILE = timesPathSchema.parse(join(ROOT, ".check", "numbers", "scenario-times.json"));
/** Where each scenario's time went, of a run of them whole alone (slice-031i, Design 5). */
const TIMES =
  RUN === "whole" || RUN === "daily"
    ? [
        scenarioTimesReporter({
          root: REPO,
          file: TIMES_FILE,
          parse,
          commitNow: commitWholeAt(REPO),
          loadNow: () => loadSchema.parse(loadavg()[0]),
          say: (line) => {
            process.stderr.write(`${line}\n`);
          },
        }),
      ]
    : [];
export default withWorkers(
  ROOT,
  REPORT[RUN],
  settingsOf(
    ROOT,
    {
      reporters: ["default", "json", ...TIMES],
      outputFile: { json: testReportOf(REPORT[RUN]) },
      projects: [
        featureSet("sqlite"),
        featureSet("evolu"),
        featureSet("jsonl-fs"),
        featureSet("all-together"),
      ],
    },
    scenarioNotForThisRun,
  ),
);
