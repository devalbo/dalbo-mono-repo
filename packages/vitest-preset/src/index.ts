import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ViteUserConfig } from "vitest/config";
import type { z } from "zod";
import { ownRunFor, packageManifestSchema, packageRootSchema, unitFor } from "./preset.ts";
import type { OwnKind, PackageManifest, PackageRoot } from "./preset.ts";
import { reportersWith } from "#src/expected/reporters.ts";
import type { NotForThisRun } from "#src/expected/skipsItself.contract.ts";
import { everyPackageWithWorkers, withWorkers } from "#src/pool/withWorkers.ts";
import { THIS_HOST } from "#src/pool/host.ts";

/** The package's package.json, read by the preset's schema; a field it lacks is said by zod. */
export const manifestIn = (root: PackageRoot): PackageManifest => {
  const text = readFileSync(join(root, "package.json"), "utf8");
  return packageManifestSchema.parse(JSON.parse(text));
};

type Given = z.input<typeof packageRootSchema>;
/** A package's `vitest.config.ts`: `export default packageConfig(import.meta.dirname);`. */
export const packageConfig = (given: Given): ViteUserConfig => {
  const root = packageRootSchema.parse(given);
  return withWorkers(root, "unit", unitFor(root, manifestIn(root)));
};

/**
 * The root's `vitest.config.ts`, a run of every package's unit tests: `export default everyPackageConfig(import.meta.dirname);`.
 * Vitest takes no reporter from a project, so the run has those that judge each package's own (slice-040b).
 */
export const everyPackageConfig = (given: Given): ViteUserConfig => {
  const config = everyPackageWithWorkers(packageRootSchema.parse(given), THIS_HOST);
  return { ...config, test: { ...config.test, reporters: reportersWith({}) } };
};

const ownRun = (given: Given, kind: OwnKind, notFor?: NotForThisRun): ViteUserConfig => {
  const root = packageRootSchema.parse(given);
  return withWorkers(root, kind, ownRunFor(kind)(root, notFor));
};

/**
 * A package's `vitest.integration.config.ts`, for its tests/integration. `notFor` says which of its tests aren't for this run, in the
 * words written beside them (slice-040b); with none every test is, and one that skips itself fails the run.
 */
export const packageIntegrationConfig = (root: Given, notFor?: NotForThisRun): ViteUserConfig =>
  ownRun(root, "integration", notFor);

/** A package's `vitest.property.config.ts`, for its tests/property. */
export const packagePropertyConfig = (root: Given): ViteUserConfig => ownRun(root, "property");

export {
  OWN_FOLDERS,
  packageManifestSchema,
  packageRootSchema,
  settingsOf,
  setupFilesWith,
  PROGRAM_LIMIT_HELD,
  TEMP_CLEANUP,
  TEST_TIMEOUT_MS,
  workspacePackageNameSchema,
} from "./preset.ts";
export type { PackageManifest, PackageRoot } from "./preset.ts";
export { withWorkers } from "#src/pool/withWorkers.ts";
export { COVERAGE_FOLDER, testReportSchema, testReportOf } from "./reports.ts";

export { checkCommandSchema } from "#src/daily/checkWords.contract.ts";
export { checksOf } from "#src/daily/checksOf.ts";

export {
  keepTimings,
  stepNameSchema,
  stopwatch,
  timingsFileOf,
  timingsSchema,
} from "#src/inTests/timings.ts";
export type { Timing } from "#src/inTests/timings.ts";
export { atTheRunsEnd } from "#src/expected/atTheRunsEnd.ts";
export { endOf, letBy, NothingBuiltError } from "#src/expected/letBy.ts";
export { broughtBySchema } from "#src/expected/letBy.contract.ts";
export type { LetByMark } from "#src/expected/letBy.contract.ts";
export { type NotForThisRun, testInRunSchema } from "#src/expected/skipsItself.contract.ts";
export { tempFolder } from "#src/inTests/tempFolders.ts";

export { endsWithSuite } from "#src/inTests/endsWithSuite.ts";
export { PROGRAM_LIMIT_MS } from "#src/inTests/programLimit.ts";
export { firstSeed, generated, generatedAsync, seededRandom } from "#src/inTests/seeded.ts";
export type { Random } from "#src/inTests/seeded.ts";
export { testTagsCounts } from "#src/checks/checkCounts.ts";
export { changedTestsKept } from "#src/daily/testsKept/changedTests.ts";
export type { ChangedTests } from "#src/daily/testsKept/changedTests.ts";
export { notOnceQuick } from "#src/quick/notOnceQuick.ts";
export { spansIn } from "#src/quick/spans.ts";
export { tagFaults } from "#src/tags/faults.ts";
export {
  type Guarantees,
  comesFromSchema,
  guaranteeNameSchema,
  guaranteeSchema,
} from "#src/tags/guarantees.contract.ts";
export { guaranteeFaults, guaranteesNotTried, guaranteesTried } from "#src/tags/guarantees.ts";
export { testRunOf } from "#src/tags/forVitest.ts";
export { taggedInFeature } from "#src/tags/read/inFeature.ts";
export { taggedInTypeScript } from "#src/tags/read/inTypeScript.ts";
export { featureTagsBeside, tagsOfFeatures } from "#src/tags/ofRun.ts";
export { featureTags } from "#src/tags/plugin.ts";
export { tagsReport } from "#src/tags/report.ts";

export { kindWithFolderSchema } from "#src/tags/kinds.contract.ts";
export {
  RETIRED,
  TAG_GROUPS,
  testFileSchema,
  testFileTextSchema,
} from "#src/tags/tags.contract.ts";
export type { ParseGherkin } from "#src/tags/read/gherkin.contract.ts";
export type { TaggedInFile, TestFile, TestRun } from "#src/tags/tags.contract.ts";

export { scenarioTimesReporter } from "#src/scenarioTimes/reporter.ts";
export { timesPathSchema } from "#src/scenarioTimes/timesOf.ts";
export { scenarioWatched, timesTold } from "#src/scenarioTimes/watched.ts";
export type { SaidOf, ScenarioWatched } from "#src/scenarioTimes/watched.ts";
export {
  atCommitSchema,
  commandNamedSchema,
  loadSchema,
  partMsSchema,
} from "#src/scenarioTimes/scenarioTimes.contract.ts";
export { stepWords } from "#src/scenarioTimes/totals.ts";
