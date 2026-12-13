import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { nonEmptyFreeText } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { packageManifestSchema } from "./preset.ts";

/**
 * coverage-exclusions-approved, bfg-mono-repo's check (its tooling/scripts/src/coverageExclusions at
 * 7ce6e0d), cut to one package's: a file its package.json leaves out of coverage has devalbo's
 * approval, with why and what tests it for real; an approval names a file still there and still
 * left out. Its own check because coverage passes on whatever the config excludes (slice-014).
 */

/** The approvals, one file at the repo's root. */
export const APPROVALS_FILE = "coverage-exclusions.approved.json";

const approvalSchema = z.strictObject({
  package: z.string().min(1),
  file: nonEmptyFreeText("a file left out of coverage, from the package's folder"),
  reason: z.strictObject({
    /** starts-programs: only starts programs, no logic; stand-in: a test's stand-in. */
    kind: z.enum(["starts-programs", "stand-in"]),
    tested: z.array(nonEmptyFreeText("a test that tests it for real, from the repo's root")).min(1),
  }),
  approvedBy: nonEmptyFreeText("who approved it, when, in their words"),
});
export type Approval = Inferred<typeof approvalSchema>;

export const approvalsSchema = z.strictObject({ approved: z.array(approvalSchema) });

export type ExclusionsReport = { readonly lines: readonly string[]; readonly passed: boolean };

/** The approvals at `repoRoot`, none when the file isn't there. */
export const approvalsIn = (repoRoot: string): readonly Approval[] => {
  const path = join(repoRoot, APPROVALS_FILE);
  return existsSync(path)
    ? approvalsSchema.parse(JSON.parse(readFileSync(path, "utf8"))).approved
    : [];
};

/** The package at `packageRoot` judged against `approvals`. */
export const checkExclusions = (
  packageRoot: string,
  approvals: readonly Approval[],
): ExclusionsReport => {
  const manifest = packageManifestSchema.parse(
    JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8")),
  );
  const own = approvals.filter((approval) => approval.package === manifest.name);
  const unapproved = manifest.coverageExclusions
    .filter((file) => !own.some((approval) => approval.file === file))
    .map(
      (file) =>
        `✗ ${manifest.name}: ${file} is left out of coverage with no approval in ${APPROVALS_FILE}`,
    );
  const stale = own
    .filter(
      (approval) =>
        !manifest.coverageExclusions.includes(approval.file) ||
        !existsSync(join(packageRoot, approval.file)),
    )
    .map(
      (approval) =>
        `✗ ${manifest.name}: ${approval.file} is approved, and isn't there or isn't left out: take the approval out`,
    );
  const refused = [...unapproved, ...stale];
  const count = manifest.coverageExclusions.length;
  return refused.length > 0
    ? { lines: [...refused, `coverage-exclusions-approved ✗: ${manifest.name}`], passed: false }
    : {
        lines: [
          `coverage-exclusions-approved ✓: ${manifest.name}, ${count === 0 ? "no exclusions" : `${String(count)} approved`}`,
        ],
        passed: true,
      };
};
