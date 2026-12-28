import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { z } from "zod";
import { packagesIn } from "#src/folderSizes/sizes.ts";
import { overridesSchema } from "#src/limits.ts";
import { readJson } from "#src/ports.ts";
import type { PortsAt } from "#src/ports.ts";
import { unable, folderPathSchema, repoPathSchema } from "#src/report.ts";
import type { CheckReport } from "#src/report.ts";
import { LIST_FILE, limitsReport, listSchema, packageNameSchema } from "./check.ts";
import type { OwnLimits } from "./check.ts";

/**
 * limits-approved, `node packages/limits/bin/limitsApproved.ts [<root>]` (slice-017, Design 4), from
 * bfg-mono-repo's tooling packages/limitsCommand.ts at 7ce6e0d: every package's own limits, from its
 * package.json's `"limits"`, against the root's list of approved loosenings. The packages are those
 * folder-sizes finds, from git's list of files, read through ports.
 */

export const USAGE = shownWords(
  "usage: node packages/limits/bin/limitsApproved.ts [<root>] [--json]",
);

/** As much of a package.json as its limits are read from. */
const manifestSchema = z.looseObject({
  name: packageNameSchema,
  limits: overridesSchema.optional(),
});

export const limitsApprovedRun = (argv: readonly unknown[], portsAt: PortsAt): CheckReport => {
  if (argv.length > 1) return unable([USAGE]);
  const { readText, listPaths } = portsAt(folderPathSchema.parse(argv[0] ?? "."));
  const paths = listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const list = readJson(readText, LIST_FILE, listSchema);
  if (list.kind === "unusable") return unable([shownWords(`✗ ${list.why}`)]);
  const own: OwnLimits[] = [];
  const unusable: ShownWords[] = [];
  for (const folder of packagesIn(paths)) {
    const manifest = readJson(
      readText,
      repoPathSchema.parse(`${folder}/package.json`),
      manifestSchema,
    );
    if (manifest.kind === "read") {
      own.push({ name: manifest.value.name, folder, overrides: manifest.value.limits ?? {} });
    } else {
      unusable.push(shownWords(`✗ ${manifest.why}`));
    }
  }
  return unusable.length > 0 ? unable(unusable) : limitsReport(own, list.value.approved);
};
