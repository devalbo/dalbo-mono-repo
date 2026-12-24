// Copied from bfg-mono-repo, tooling/scripts/src/packages/conventionCheck.ts, at 7ce6e0de020e62c8178cee8010aaeb97934e9b3f.
import { freeText } from "@brute-force-games/brands";
import type { Inferred } from "@brute-force-games/brands";
import { z } from "zod";
import { scriptCommandSchema } from "#src/brands.ts";
import { dependencyNameSchema } from "#src/catalog/catalog.ts";
import { checkNameSchema } from "#src/checks/names.ts";
import type { CheckReport } from "#src/lintDisables/check.ts";
import type { ConventionFinding } from "./conventionFindings.ts";

/**
 * config-by-convention's approved list, tooling/config-conventions.approved.json (the user,
 * 2026-11-27: "An approved list (Recommended)"): each package's compiler option, or script's
 * command, or its react preset outside the browser preset, that differs from the conventions with
 * the user's word, and why. A finding with no row fails, and so does a row no package needs any
 * more; a missing script has no row to take. The preset row is for React run outside a browser,
 * such as Ink's in a terminal, which wants React's lint and no DOM types (slice-258a; the user,
 * 2026-11-30: "Teach the check a preset row (Recommended)").
 */

const LIST_FILE = "tooling/config-conventions.approved.json";

const why = freeText("why a package's config differs from the conventions");
const approvedBy = freeText("the user's words approving it, and when");

const rowSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("compiler-option"),
    package: dependencyNameSchema,
    option: freeText("the compiler option a package sets otherwise"),
    why,
    approvedBy,
  }),
  z.strictObject({
    kind: z.literal("script"),
    package: dependencyNameSchema,
    script: checkNameSchema,
    command: scriptCommandSchema,
    why,
    approvedBy,
  }),
  z.strictObject({
    kind: z.literal("preset"),
    package: dependencyNameSchema,
    why,
    approvedBy,
  }),
]);
type ConventionRow = Inferred<typeof rowSchema>;

const listSchema = z.strictObject({ approved: z.array(rowSchema) });

/** Whether `row` approves `finding`. */
const approves = (row: ConventionRow, finding: ConventionFinding): boolean => {
  if (row.package !== finding.name || row.kind !== finding.kind) {
    return false;
  }
  if (row.kind === "preset") {
    return true;
  }
  return row.kind === "compiler-option"
    ? row.option === finding.what
    : row.script === finding.what && row.command === finding.command;
};

/** What `row` approves, in words. */
const rowWords = (row: ConventionRow): CheckReport["lines"][number] => {
  if (row.kind === "preset") {
    return `${row.package}'s react preset outside the browser preset`;
  }
  return row.kind === "compiler-option"
    ? `${row.package}'s ${row.option}`
    : `${row.package}'s ${row.script} as \`${row.command}\``;
};

/** Every finding against the approved rows: each without one refused, each row unused stale. */
const conventionsReport = (
  packages: readonly ConventionFinding["name"][],
  findings: readonly ConventionFinding[],
  rows: readonly ConventionRow[],
): CheckReport => {
  const refused = findings.filter((finding) => !rows.some((row) => approves(row, finding)));
  const stale = rows.filter((row) => !findings.some((finding) => approves(row, finding)));
  const lines = [
    ...refused.map(({ words }) => words),
    ...stale.map(
      (row) =>
        `✗ ${LIST_FILE} approves ${rowWords(row)}, which no package differs by any more: remove its row`,
    ),
  ];
  return lines.length === 0
    ? {
        passed: true,
        lines: [
          `config-by-convention ✓: ${String(packages.length)} packages, each by the conventions but the ${String(rows.length)} approved`,
        ],
      }
    : {
        passed: false,
        lines: [
          ...lines,
          `config-by-convention ✗: ${String(refused.length)} refused, ${String(stale.length)} stale, of ${String(packages.length)} packages`,
        ],
      };
};

export type { ConventionRow };
export { conventionsReport, LIST_FILE, listSchema };
