// Copied from bfg-mono-repo, tooling/scripts/src/packages/conventionCommand.ts, at 7ce6e0de020e62c8178cee8010aaeb97934e9b3f.
import { join, resolve } from "node:path";
import type { CheckReport } from "#src/lintDisables/check.ts";
import { reasonWords, readJson } from "#src/parts.ts";
import { conventionsReport, LIST_FILE, listSchema } from "./conventionCheck.ts";
import { findingWhatSchema } from "./conventionFindings.ts";
import { findingsIn } from "./conventionWorkspace.ts";

/**
 * config-by-convention, `node tooling/scripts/bin/configConventions.ts [<root>]` (roadmap
 * slice-254, piece E): every workspace package's tsconfigs and scripts, and the root's lint,
 * against the conventions and the root's approved list (conventionWorkspace.ts).
 */

const USAGE = "usage: node tooling/scripts/bin/configConventions.ts [<root>]";

const configConventionsRun = (
  argv: Readonly<typeof process.argv>,
  workingFolder: Parameters<typeof resolve>[0],
): CheckReport => {
  if (argv.length > 1) {
    return { passed: false, lines: [USAGE] };
  }
  const root = findingWhatSchema.parse(resolve(workingFolder, argv[0] ?? "."));
  const found = findingsIn(root);
  if (found.kind === "refused") {
    return found.report;
  }
  const list = readJson(join(root, LIST_FILE), listSchema);
  return list.kind === "unusable"
    ? {
        passed: false,
        lines: list.unusable.map(({ reason }) => `✗ ${LIST_FILE}: ${reasonWords(reason)}`),
      }
    : conventionsReport(found.packages, found.findings, list.value.approved);
};

export { configConventionsRun, USAGE };
