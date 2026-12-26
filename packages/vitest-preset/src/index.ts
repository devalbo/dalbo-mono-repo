import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ViteUserConfig } from "vitest/config";
import { ownRunFor, packageManifestSchema, packageRootSchema, unitFor } from "./preset.ts";
import type { OwnKind, PackageManifest, PackageRoot } from "./preset.ts";
import { everyPackageWithWorkers, withWorkers } from "./pool/withWorkers.ts";

/** The package's package.json, read by the preset's schema; a field it lacks is said by zod. */
export const manifestIn = (root: PackageRoot): PackageManifest =>
  packageManifestSchema.parse(JSON.parse(readFileSync(join(root, "package.json"), "utf8")));

/** A package's `vitest.config.ts`: `export default packageConfig(import.meta.dirname);`. */
export const packageConfig = (given: unknown): ViteUserConfig => {
  const root = packageRootSchema.parse(given);
  return withWorkers(root, "unit", unitFor(root, manifestIn(root)));
};

/** The root's `vitest.config.ts`, a run of every package's unit tests: `export default everyPackageConfig(import.meta.dirname);`. */
export const everyPackageConfig = (given: ImportMeta["dirname"]): ViteUserConfig =>
  everyPackageWithWorkers(packageRootSchema.parse(given));

const ownRun = (given: unknown, kind: OwnKind): ViteUserConfig => {
  const root = packageRootSchema.parse(given);
  return withWorkers(root, kind, ownRunFor(kind)(root));
};

/** A package's `vitest.integration.config.ts`, for its tests/integration. */
export const packageIntegrationConfig = (root: unknown): ViteUserConfig =>
  ownRun(root, "integration");

/** A package's `vitest.property.config.ts`, for its tests/property. */
export const packagePropertyConfig = (root: unknown): ViteUserConfig => ownRun(root, "property");

/** A package's `vitest.seams.config.ts`, for its tests/seams: each port's fake and adapter held to one set of cases (slice-012f, answer 14). */
export const packageSeamsConfig = (root: unknown): ViteUserConfig => ownRun(root, "seams");

export {
  coverageMinimumSchema,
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
export type {
  CoverageMinimum,
  OwnKind,
  PackageManifest,
  PackageRoot,
  WorkspacePackageName,
} from "./preset.ts";
export { withWorkers } from "./pool/withWorkers.ts";
export { COVERAGE_FOLDER, testKindSchema, testReportOf } from "./reports.ts";
export type { TestKind } from "./reports.ts";
export { checkCommandSchema } from "#src/daily/checkWords.contract.ts";
export { checksOf } from "#src/daily/checksOf.ts";
export { configFileSchema, kindOfConfig } from "./daily/kinds.ts";
export { APPROVALS_FILE, approvalsIn, approvalsSchema, checkExclusions } from "./exclusions.ts";
export type { Approval, ExclusionsReport } from "./exclusions.ts";
export {
  keepTimings,
  stepNameSchema,
  stopwatch,
  TIMINGS_FOLDER,
  timingsFileOf,
  timingsSchema,
} from "./timings.ts";
export type { StepName, Stopwatch, Timing, Timings } from "./timings.ts";
export { removeTempFolders, tempFolder, tempPrefixSchema } from "./inTests/tempFolders.ts";
export type { Remove, TempFolder, TempPrefix } from "./inTests/tempFolders.ts";
export { endsWithSuite } from "#src/inTests/endsWithSuite.ts";
export { PROGRAM_LIMIT_MS } from "./inTests/programLimit.ts";
export { firstSeed, generated, generatedAsync, seededRandom } from "./inTests/seeded.ts";
export type { Random } from "./inTests/seeded.ts";
export { changedTestsKept } from "#src/daily/testsKept/changedTests.ts";
export type { ChangedTests } from "#src/daily/testsKept/changedTests.ts";
export { notOnceQuick } from "./quick/notOnceQuick.ts";
export { spansIn } from "./quick/spans.ts";
export { tagFaults } from "./tags/faults.ts";
export { testRunOf } from "./tags/forVitest.ts";
export { taggedInFeature } from "./tags/inFeature.ts";
export { taggedInTypeScript } from "./tags/inTypeScript.ts";
export { tagsOfFeatures } from "./tags/ofRun.ts";
export { featureTags } from "./tags/plugin.ts";
export { tagsReport } from "./tags/report.ts";
export { tagOf } from "./tags/tagOf.ts";
export { RETIRED, TAG_GROUPS, testFileSchema, testFileTextSchema } from "./tags/tags.contract.ts";
export type {
  ParseGherkin,
  TaggedInFile,
  TestFile,
  TestRun,
  TestTag,
} from "./tags/tags.contract.ts";
