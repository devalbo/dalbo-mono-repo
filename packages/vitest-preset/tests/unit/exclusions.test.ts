import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { APPROVALS_FILE, approvalsIn, approvalsSchema, checkExclusions } from "../../src/index.ts";
import type { Approval } from "../../src/index.ts";
import { tempFolder } from "../../src/inTests/tempFolders.ts";

/** A file of a package, from its folder. */
type PackageFile = Approval["file"];
const fileOf = (path: unknown): PackageFile =>
  approvalsSchema.shape.approved.element.shape.file.parse(path);

/** A package folder with `exclusions` in its package.json and `files` under it. */
const packageWith = (exclusions: readonly unknown[], files: readonly unknown[] = []) => {
  const root = tempFolder("exclusions-");
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify({ name: "dalbo", coverageMinimum: 100, coverageExclusions: exclusions }),
  );
  for (const file of files) {
    mkdirSync(join(root, "src"), { recursive: true });
    writeFileSync(join(root, fileOf(file)), "");
  }
  return root;
};

const approvalOf = (file: unknown, pkg = "dalbo"): Approval => {
  const [approval] = approvalsSchema.parse({
    approved: [
      {
        package: pkg,
        file,
        reason: {
          kind: "starts-programs",
          tested: ["packages/dalbo/tests/integration/bin.test.ts"],
        },
        approvedBy: 'devalbo, 2026-12-13: "yes"',
      },
    ],
  }).approved;
  if (approval === undefined) {
    throw new Error("no approval made");
  }
  return approval;
};

describe("coverage-exclusions-approved", () => {
  it("passes a package that leaves nothing out", () => {
    expect(checkExclusions(packageWith([]), [])).toEqual({
      lines: ["coverage-exclusions-approved ✓: dalbo, no exclusions"],
      passed: true,
    });
  });

  it("passes one whose every exclusion is approved, and counts them", () => {
    const root = packageWith(["src/spawn.ts"], ["src/spawn.ts"]);
    expect(checkExclusions(root, [approvalOf("src/spawn.ts")])).toEqual({
      lines: ["coverage-exclusions-approved ✓: dalbo, 1 approved"],
      passed: true,
    });
  });

  it("refuses one left out with no approval", () => {
    const report = checkExclusions(packageWith(["src/spawn.ts"], ["src/spawn.ts"]), []);
    expect(report.passed).toBe(false);
    expect(report.lines[0]).toMatch(/src\/spawn\.ts is left out of coverage with no approval/u);
  });

  it("refuses an approval for a file gone, or no longer left out", () => {
    expect(checkExclusions(packageWith(["src/gone.ts"]), [approvalOf("src/gone.ts")]).passed).toBe(
      false,
    );
    const report = checkExclusions(packageWith([], ["src/spawn.ts"]), [approvalOf("src/spawn.ts")]);
    expect(report.lines[0]).toMatch(/isn't there or isn't left out/u);
  });

  it("ignores another package's approvals", () => {
    const other = approvalOf("src/spawn.ts", "dalbo-brands");
    expect(checkExclusions(packageWith([]), [other]).passed).toBe(true);
  });
});

describe("the approvals file", () => {
  it("is none when it isn't there", () => {
    expect(approvalsIn(tempFolder("approvals-"))).toEqual([]);
  });

  it("is read by its schema when it is", () => {
    const root = tempFolder("approvals-");
    writeFileSync(
      join(root, APPROVALS_FILE),
      JSON.stringify({ approved: [approvalOf("src/a.ts")] }),
    );
    expect(approvalsIn(root)).toEqual([approvalOf("src/a.ts")]);
  });
});
