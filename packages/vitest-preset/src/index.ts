import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ViteUserConfig } from "vitest/config";
import { ownRunFor, packageManifestSchema, packageRootSchema, unitFor } from "./preset.ts";
import type { PackageManifest, PackageRoot } from "./preset.ts";

/** The package's package.json, read by the preset's schema; a field it lacks is said by zod. */
export const manifestIn = (root: PackageRoot): PackageManifest =>
  packageManifestSchema.parse(JSON.parse(readFileSync(join(root, "package.json"), "utf8")));

/** A package's `vitest.config.ts`: `export default packageConfig(import.meta.dirname);`. */
export const packageConfig = (given: unknown): ViteUserConfig => {
  const root = packageRootSchema.parse(given);
  return unitFor(root, manifestIn(root));
};

/** A package's `vitest.integration.config.ts`, for its tests/integration. */
export const packageIntegrationConfig = (root: unknown): ViteUserConfig =>
  ownRunFor("integration")(packageRootSchema.parse(root));

/** A package's `vitest.property.config.ts`, for its tests/property. */
export const packagePropertyConfig = (root: unknown): ViteUserConfig =>
  ownRunFor("property")(packageRootSchema.parse(root));

/** A package's `vitest.seams.config.ts`, for its tests/seams: each port's fake and adapter held to one set of cases (slice-012f, answer 14). */
export const packageSeamsConfig = (root: unknown): ViteUserConfig =>
  ownRunFor("seams")(packageRootSchema.parse(root));

export {
  coverageMinimumSchema,
  OWN_FOLDERS,
  packageManifestSchema,
  packageRootSchema,
  settingsOf,
  setupFilesWith,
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
export { COVERAGE_FOLDER, testKindSchema, testReportOf } from "./reports.ts";
export type { TestKind } from "./reports.ts";
export { configFileSchema, DAILY_KINDS, DAILY_TASKS, kindOfConfig } from "./daily/kinds.ts";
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
export { firstSeed, generated, generatedAsync, seededRandom } from "./seeded.ts";
export type { Random } from "./seeded.ts";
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
