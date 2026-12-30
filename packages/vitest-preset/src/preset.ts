import { fileURLToPath } from "node:url";
import { defaultBranded, nonEmptyFreeText } from "dalbo-brands";
import type { DeepReadonly, Inferred } from "dalbo-brands";
import { configDefaults, defineConfig } from "vitest/config";
import type { TestUserConfig, ViteUserConfig } from "vitest/config";
import { z } from "zod";
import { saidOnStdout, sayingWhatWaits } from "#src/expected/atTheRunsEnd.ts";
import { refusedByExit, refusingExpectedFailures } from "#src/expected/expectedFailures.ts";
import { refusingWrittenOff } from "#src/expected/writtenOff.ts";
import { COVERAGE_FOLDER, testReportOf } from "./reports.ts";
import { kindWithFolderSchema } from "#src/tags/kinds.contract.ts";
import { tagsOfPackage } from "#src/tags/ofRun.ts";

/**
 * Every package's Vitest settings, copied from bfg-mono-repo's preset (its src/preset.ts at
 * 7ce6e0d). Only a package's own unit tests count toward its coverage (bfg's user, 2026-11-14:
 * "coverage should all come from unit tests"; devalbo, 2026-12-13: "i'm cool with adopting bfg
 * monorepo patterns wholesale"): its tests/unit, with coverage held at its package.json's
 * `coverageMinimum`; every other kind from a folder of its own, run apart, with none.
 */

/** A workspace package's own name, as its package.json gives it. */
export const workspacePackageNameSchema = defaultBranded(
  "WorkspacePackageName",
  z.string().regex(/^(?:@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*$/u),
).schema();

/** A package's folder, whole: what its `import.meta.dirname` gives, read where it comes in. */
export const packageRootSchema = defaultBranded("PackageRoot", z.string().min(1)).schema();
export type PackageRoot = Inferred<typeof packageRootSchema>;

/** The least coverage a package's unit tests may give, in percent, on every measure. */
export const coverageMinimumSchema = defaultBranded(
  "CoverageMinimum",
  z.number().int().min(0).max(100),
).schema();

/** What the preset reads of a package's package.json. */
export const packageManifestSchema = z.object({
  name: workspacePackageNameSchema,
  coverageMinimum: coverageMinimumSchema,
  /** Each approved by devalbo, with why (coverage-exclusions-approved). */
  coverageExclusions: z
    .array(nonEmptyFreeText("a file left out of coverage, from the package's folder"))
    .default([]),
});
export type PackageManifest = Inferred<typeof packageManifestSchema>;

/** The kinds run apart from the unit tests, each from its folder. */
const ownKindSchema = kindWithFolderSchema.exclude(["unit"]);
export type OwnKind = z.input<typeof ownKindSchema>;

/** Each one's folder, by the kinds there are: a kind that's added has its own here, and is left out of the unit run. */
export const ownFolderOf = (kind: OwnKind): `tests/${OwnKind}` => `tests/${kind}`;
export const OWN_FOLDERS = ownKindSchema.options.map((kind) => ownFolderOf(kind));

/** How long a test or a hook may run, in milliseconds, as Vitest takes it: three times its default. */
export const TEST_TIMEOUT_MS: NonNullable<TestUserConfig["testTimeout"]> = 15_000;

/** The setup file every kind's run takes: each test file's temp folders removed at its end (A13). */
export const TEMP_CLEANUP = fileURLToPath(new URL("inTests/tempCleanup.ts", import.meta.url));
/** The other: a test that starts a program held to a minute at least (slice-031h). */
export const PROGRAM_LIMIT_HELD = fileURLToPath(
  new URL("inTests/programLimitHeld.ts", import.meta.url),
);

/**
 * A run's setup files: its own, after the preset's two, which they never replace (slice-031a, item 132). For
 * a run's `projects` too, each of which takes nothing from the run's own settings.
 */
export const setupFilesWith = (
  own: DeepReadonly<NonNullable<TestUserConfig["setupFiles"]>>,
): Extract<TestUserConfig["setupFiles"], readonly (typeof TEMP_CLEANUP)[]> => [
  TEMP_CLEANUP,
  PROGRAM_LIMIT_HELD,
  ...[own].flat(),
];

/** A run's reporters, `default` unless it names its own, and the three beside them: an expected failure and a test written off are refused, and those let by as not built yet are counted. */
const reportersWith = ({ reporters: own = "default" }: TestUserConfig) => [
  ...(Array.isArray(own) ? own : [own]),
  refusingExpectedFailures(refusedByExit),
  refusingWrittenOff(refusedByExit),
  sayingWhatWaits(saidOnStdout, refusedByExit),
];

/**
 * The settings every run shares, `test` laid over them: its setup files after the cleanup, its
 * reporters beside those that refuse a test expected to fail or written off, and the list of its package's tags.
 */
export const settingsOf = (root: PackageRoot, test: TestUserConfig): ViteUserConfig =>
  defineConfig({
    root,
    test: {
      testTimeout: TEST_TIMEOUT_MS,
      hookTimeout: TEST_TIMEOUT_MS,
      tags: tagsOfPackage(root),
      // One marked `only` skips the rest of its file, and Vitest lets it by unless told, but on a build machine (slice-040).
      allowOnly: false,
      ...test,
      setupFiles: setupFilesWith(test.setupFiles ?? []),
      reporters: reportersWith(test),
    },
  });

/**
 * A package's unit run: every test but those in another kind's folder, as bfg's preset has it, so a
 * test put anywhere else still runs, as a unit test (cl-rv1's finding 1 on slice-014), with coverage
 * over src held at its minimum.
 */
export const unitFor = (root: PackageRoot, manifest: PackageManifest): ViteUserConfig =>
  settingsOf(root, {
    name: "unit",
    include: ["tests/**/*.test.ts"],
    exclude: [...configDefaults.exclude, ...OWN_FOLDERS.map((folder) => `${folder}/**`)],
    reporters: ["default", "json"],
    outputFile: { json: testReportOf("unit") },
    coverage: {
      provider: "v8",
      reportsDirectory: COVERAGE_FOLDER,
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.d.ts", ...manifest.coverageExclusions],
      reporter: ["text", "text-summary", "json-summary"],
      thresholds: {
        lines: manifest.coverageMinimum,
        branches: manifest.coverageMinimum,
        functions: manifest.coverageMinimum,
        statements: manifest.coverageMinimum,
      },
    },
  });

/**
 * A package's run of one other kind: its folder's tests, no coverage, its files together, as vitest
 * runs them by default (slice-022a, Design 3; devalbo: "we should maybe step it up"), one at a time
 * until then.
 */
export const ownRunFor =
  (kind: OwnKind) =>
  (root: PackageRoot): ViteUserConfig =>
    settingsOf(root, {
      name: kind,
      include: [`${ownFolderOf(kind)}/**/*.test.ts`],
      reporters: ["default", "json"],
      outputFile: { json: testReportOf(kind) },
    });
