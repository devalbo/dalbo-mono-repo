import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  COVERAGE_FOLDER,
  manifestIn,
  OWN_FOLDERS,
  packageConfig,
  packageIntegrationConfig,
  packageManifestSchema,
  packagePropertyConfig,
  TEST_TIMEOUT_MS,
  testKindSchema,
  testReportOf,
} from "../../src/index.ts";

/** A package folder of its own, its package.json holding `manifest`. */
const packageWith = (manifest: object): string => {
  const root = mkdtempSync(join(tmpdir(), "preset-"));
  writeFileSync(join(root, "package.json"), JSON.stringify(manifest));
  return root;
};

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

  it("takes tests/unit alone, leaving every other kind's folder out", () => {
    expect(test?.include).toEqual(["tests/unit/**/*.test.ts"]);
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
  ] as const)("%s: its folder alone, one file at a time, no coverage", (kind, configOf) => {
    const { test } = configOf(root);
    expect(test?.name).toBe(kind);
    expect(test?.include).toEqual([`${OWN_FOLDERS[kind]}/**/*.test.ts`]);
    expect(test?.fileParallelism).toBe(false);
    expect(test?.coverage).toBeUndefined();
    expect(test?.outputFile).toEqual({ json: testReportOf(kind) });
  });
});

describe("the kinds", () => {
  it("are unit, integration, property and features, each with a report of its own", () => {
    expect(testKindSchema.options).toEqual(["unit", "integration", "property", "features"]);
    expect(new Set(testKindSchema.options.map(testReportOf)).size).toBe(4);
  });
});
