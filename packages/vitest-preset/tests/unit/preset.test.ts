import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  COVERAGE_FOLDER,
  manifestIn,
  OWN_FOLDERS,
  packageConfig,
  packageIntegrationConfig,
  packageManifestSchema,
  packageRootSchema,
  packagePropertyConfig,
  packageSeamsConfig,
  settingsOf,
  setupFilesWith,
  PROGRAM_LIMIT_HELD,
  TEMP_CLEANUP,
  TEST_TIMEOUT_MS,
  testKindSchema,
  testReportOf,
} from "../../src/index.ts";
import { tempFolder } from "../../src/inTests/tempFolders.ts";

/** The preset's own setup files, in every run. */
const PRESETS = [TEMP_CLEANUP, PROGRAM_LIMIT_HELD];

/**
 * A package folder, its package.json holding `manifest`; in a folder of its own, since a run looks for a `shared-test/`
 * in every package beside its own, and the system's temp folder has thousands of folders.
 */
const packageWith = (manifest: object) => {
  const root = join(tempFolder("preset-"), "package");
  mkdirSync(root);
  writeFileSync(join(root, "package.json"), JSON.stringify(manifest));
  return packageRootSchema.parse(root);
};

const HERE = packageRootSchema.parse(".");

describe("the package's manifest", () => {
  it("reads its name, minimum and exclusions, none by default", () => {
    const root = packageWith({ name: "dalbo", coverageMinimum: 100 });
    expect(manifestIn(root)).toEqual({
      name: "dalbo",
      coverageMinimum: 100,
      coverageExclusions: [],
    });
  });

  it("refuses one with no minimum, or one over 100", () => {
    expect(() => manifestIn(packageWith({ name: "dalbo" }))).toThrow(/coverageMinimum/u);
    expect(packageManifestSchema.safeParse({ name: "dalbo", coverageMinimum: 101 }).success).toBe(
      false,
    );
  });

  it("refuses a name npm wouldn't take", () => {
    expect(
      packageManifestSchema.safeParse({ name: "Dalbo Tools", coverageMinimum: 100 }).success,
    ).toBe(false);
  });
});

describe("the unit run", () => {
  const root = packageWith({
    name: "dalbo",
    coverageMinimum: 90,
    coverageExclusions: ["src/left.ts"],
  });
  const { test } = packageConfig(root);

  it("takes every test but another kind's folder's", () => {
    expect(test?.include).toEqual(["tests/**/*.test.ts"]);
    for (const folder of Object.values(OWN_FOLDERS)) {
      expect(test?.exclude).toContain(`${folder}/**`);
    }
  });

  it("holds coverage over src at the package's minimum, its exclusions left out", () => {
    expect(test?.coverage).toMatchObject({
      reportsDirectory: COVERAGE_FOLDER,
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.d.ts", "src/left.ts"],
      thresholds: { lines: 90, branches: 90, functions: 90, statements: 90 },
    });
  });

  it("reports as unit, with the shared timeouts", () => {
    expect(test?.name).toBe("unit");
    expect(test?.outputFile).toEqual({ json: testReportOf("unit") });
    expect(test?.testTimeout).toBe(TEST_TIMEOUT_MS);
    expect(test?.hookTimeout).toBe(TEST_TIMEOUT_MS);
  });
});

describe("the other kinds' runs", () => {
  const root = packageWith({ name: "dalbo", coverageMinimum: 100 });

  it.each([
    ["integration", packageIntegrationConfig],
    ["property", packagePropertyConfig],
    ["seams", packageSeamsConfig],
  ] as const)("%s: its folder alone, its files together, no coverage", (kind, configOf) => {
    const { test } = configOf(root);
    expect(test?.name).toBe(kind);
    expect(test?.include).toEqual([`${OWN_FOLDERS[kind]}/**/*.test.ts`]);
    expect(test?.fileParallelism).toBeUndefined();
    expect(test?.coverage).toBeUndefined();
    expect(test?.outputFile).toEqual({ json: testReportOf(kind) });
  });
});

describe("a run's setup files (slice-031a, item 132)", () => {
  it("come after the preset's own two, never in their place, one or many", () => {
    const own = ["tests/steps.ts", "tests/more.ts"];
    expect(settingsOf(HERE, { setupFiles: own }).test?.setupFiles).toEqual([...PRESETS, ...own]);
    expect(settingsOf(HERE, { setupFiles: "tests/steps.ts" }).test?.setupFiles).toEqual([
      ...PRESETS,
      "tests/steps.ts",
    ]);
  });

  it("are the preset's two alone when a run has none of its own", () => {
    expect(settingsOf(HERE, {}).test?.setupFiles).toEqual(PRESETS);
    expect(setupFilesWith()).toEqual(PRESETS);
  });
});

describe("the kinds", () => {
  it("are unit, integration, property, seams, scenarios, those whole and those quick apart, and stress, each with a report of its own", () => {
    expect(testKindSchema.options).toEqual([
      "unit",
      "integration",
      "property",
      "seams",
      "scenarios",
      "scenarios-whole",
      "scenarios-quick",
      "stress",
    ]);
    expect(new Set(testKindSchema.options.map(testReportOf)).size).toBe(8);
  });
});
