import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  COVERAGE_FOLDER,
  manifestIn,
  OWN_FOLDERS,
  packageConfig,
  packageIntegrationConfig,
  packageManifestSchema,
  packageRootSchema,
  packagePropertyConfig,
  settingsOf,
  setupFilesWith,
  PROGRAM_LIMIT_HELD,
  TEMP_CLEANUP,
  TEST_TIMEOUT_MS,
  testReportSchema,
  testReportOf,
} from "#src/index.ts";
import { tempFolder } from "#src/inTests/tempFolders.ts";

/** The preset's own setup files, in every run. */
const PRESETS = [TEMP_CLEANUP, PROGRAM_LIMIT_HELD];

/**
 * A package folder, its package.json holding `manifest`; in a folder of its own, since a run looks for a `shared-test/`
 * in every package beside its own, and the system's temp folder has thousands of folders.
 */
const packageWith = (manifest: Readonly<Partial<z.input<typeof packageManifestSchema>>>) => {
  const root = join(tempFolder("preset-"), "package");
  mkdirSync(root);
  writeFileSync(join(root, "package.json"), JSON.stringify(manifest));
  return packageRootSchema.parse(root);
};

const HERE = packageRootSchema.parse(".");

describe("the package's manifest", () => {
  it("reads its name, minimum and exclusions, none by default", () => {
    // Arrange
    const root = packageWith({ name: "dalbo", coverageMinimum: 100 });

    // Act, Assert
    expect(manifestIn(root)).toStrictEqual({
      name: "dalbo",
      coverageMinimum: 100,
      coverageExclusions: [],
    });
  });

  it("refuses one with no minimum, or one over 100", () => {
    // Act, Assert
    expect(() => manifestIn(packageWith({ name: "dalbo" }))).toThrow(/coverageMinimum/u);
    expect(packageManifestSchema.safeParse({ name: "dalbo", coverageMinimum: 101 }).success).toBe(
      false,
    );
  });

  it("refuses a name npm wouldn't take", () => {
    // Act, Assert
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
    // Assert
    expect(test?.include).toStrictEqual(["tests/**/*.test.ts"]);
    for (const folder of OWN_FOLDERS) {
      expect(test?.exclude).toContain(`${folder}/**`);
    }
  });

  it("holds coverage over src at the package's minimum, its exclusions left out", () => {
    // Assert
    expect(test?.coverage).toMatchObject({
      reportsDirectory: COVERAGE_FOLDER,
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.d.ts", "src/left.ts"],
      thresholds: { lines: 90, branches: 90, functions: 90, statements: 90 },
    });
  });

  it("reports as unit, with the shared timeouts", () => {
    // Assert
    expect(test?.name).toBe("unit");
    expect(test?.outputFile).toStrictEqual({ json: testReportOf("unit") });
    expect(test?.testTimeout).toBe(TEST_TIMEOUT_MS);
    expect(test?.hookTimeout).toBe(TEST_TIMEOUT_MS);
  });
});

describe("the other kinds' runs", () => {
  const root = packageWith({ name: "dalbo", coverageMinimum: 100 });

  it.each<[kind: "integration" | "property", configOf: typeof packageIntegrationConfig]>([
    ["integration", packageIntegrationConfig],
    ["property", packagePropertyConfig],
  ])("%s: its folder alone, its files together, no coverage", (kind, configOf) => {
    // Act
    const { test } = configOf(root);

    // Assert
    expect(test?.name).toBe(kind);
    expect(test?.include).toStrictEqual([`tests/${kind}/**/*.test.ts`]);
    expect(test?.fileParallelism).toBeUndefined();
    expect(test?.coverage).toBeUndefined();
    expect(test?.outputFile).toStrictEqual({ json: testReportOf(kind) });
  });
});

describe("a run's setup files (slice-031a, item 132)", () => {
  it("come after the preset's own two, never in their place, one or many", () => {
    // Arrange
    const own = ["tests/steps.ts", "tests/more.ts"];

    // Act, Assert
    expect(settingsOf(HERE, { setupFiles: own }).test?.setupFiles).toStrictEqual([
      ...PRESETS,
      ...own,
    ]);
    expect(settingsOf(HERE, { setupFiles: "tests/steps.ts" }).test?.setupFiles).toStrictEqual([
      ...PRESETS,
      "tests/steps.ts",
    ]);
  });

  it("are the preset's two alone when a run has none of its own", () => {
    // Act, Assert
    expect(settingsOf(HERE, {}).test?.setupFiles).toStrictEqual(PRESETS);
    expect(setupFilesWith([])).toStrictEqual(PRESETS);
  });
});

describe("the kinds", () => {
  it("are unit, integration, property, scenarios, those whole and those quick apart, stress and e2e, each with a report of its own", () => {
    // Assert
    expect(testReportSchema.options).toStrictEqual([
      "unit",
      "integration",
      "property",
      "scenarios",
      "scenarios-whole",
      "scenarios-quick",
      "stress",
      "e2e",
    ]);
    expect(new Set(testReportSchema.options.map(testReportOf)).size).toBe(8);
  });
});
