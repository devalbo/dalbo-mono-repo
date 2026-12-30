import { shownWords } from "dalbo-brands";
import { z } from "zod";
import { packagesIn } from "#src/folderSizes/sizes.ts";
import { overridesSchema } from "#src/limitsApproved/limits.ts";
import { manifestsIn, readJson } from "#src/reading/ports.ts";
import type { PortsAt } from "#src/reading/ports.ts";
import { unable, folderPathSchema } from "#src/report.ts";
import type { Argv, CheckReport } from "#src/report.ts";
import { LIST_FILE, limitsReport, listSchema, packageNameSchema } from "./check.ts";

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

export const limitsApprovedRun = async (argv: Argv, portsAt: PortsAt): Promise<CheckReport> => {
  if (argv.length > 1) return unable([USAGE]);
  const { readText, listPaths } = portsAt(folderPathSchema.parse(argv[0] ?? "."));
  const paths = await listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const list = readJson(readText, LIST_FILE, listSchema);
  if (list.kind === "unusable") return unable([shownWords(`✗ ${list.why}`)]);
  const { read, unusable } = manifestsIn(packagesIn(paths), readText, manifestSchema);
  if (unusable.length > 0) return unable(unusable);
  const own = read.map(({ folder, manifest }) => ({
    name: manifest.name,
    folder,
    overrides: manifest.limits ?? {},
  }));
  return limitsReport(own, list.value.rows);
};
