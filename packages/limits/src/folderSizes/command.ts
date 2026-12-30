import { shownWords } from "dalbo-brands";
import { limitsWith, overridesOf, packageJsonSchema } from "#src/limitsApproved/limits.ts";
import { manifestsIn, readJson } from "#src/reading/ports.ts";
import type { PortsAt } from "#src/reading/ports.ts";
import { unable, folderPathSchema } from "#src/report.ts";
import type { Argv, CheckReport } from "#src/report.ts";
import { LIST_FILE, listSchema, sizesReport } from "./check.ts";
import { folderSizesOf, packagesIn } from "./sizes.ts";

/**
 * folder-sizes, `node packages/limits/bin/folderSizes.ts [<root>]` (slice-017, Design 3), from
 * bfg-mono-repo's tooling folderSizes/command.ts at 7ce6e0d: every folder under a package's `src/`
 * and `tests/`, among the files under the root git tracks or would, against the root's list of
 * folders allowed past the limit. Git and the files are read through ports; nothing here runs git.
 */

export const USAGE = shownWords("usage: node packages/limits/bin/folderSizes.ts [<root>] [--json]");

export const folderSizesRun = async (argv: Argv, portsAt: PortsAt): Promise<CheckReport> => {
  if (argv.length > 1) return unable([USAGE]);
  const { readText, listPaths } = portsAt(folderPathSchema.parse(argv[0] ?? "."));
  const paths = await listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const list = readJson(readText, LIST_FILE, listSchema);
  if (list.kind === "unusable") return unable([shownWords(`✗ ${list.why}`)]);
  const { read, unusable } = manifestsIn(packagesIn(paths), readText, packageJsonSchema);
  if (unusable.length > 0) return unable(unusable);
  /** Each package with its folder limit, from its package.json's `"limits"`. */
  const held = read.map(({ folder, manifest }) => ({
    folder,
    limit: limitsWith(overridesOf(manifest)).folderEntries,
  }));
  return sizesReport(folderSizesOf(paths, held), list.value.rows);
};
