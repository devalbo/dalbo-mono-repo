import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { z } from "zod";
import { limitsWith, overridesOf } from "#src/limits.ts";
import { readJson } from "#src/ports.ts";
import type { PortsAt, ReadText } from "#src/ports.ts";
import { unable, folderPathSchema, repoPathSchema } from "#src/report.ts";
import type { CheckReport, RepoPath } from "#src/report.ts";
import { LIST_FILE, listSchema, sizesReport } from "./check.ts";
import { folderSizesOf, packagesIn } from "./sizes.ts";
import type { HeldPackage } from "./sizes.ts";

/**
 * folder-sizes, `node packages/limits/bin/folderSizes.ts [<root>]` (slice-017, Design 3), from
 * bfg-mono-repo's tooling folderSizes/command.ts at 7ce6e0d: every folder under a package's `src/`
 * and `tests/`, among the files under the root git tracks or would, against the root's list of
 * folders allowed past the limit. Git and the files are read through ports; nothing here runs git.
 */

export const USAGE = shownWords("usage: node packages/limits/bin/folderSizes.ts [<root>] [--json]");

/** Each package with its folder limit, from its package.json's `"limits"`, and why any can't be read. */
const heldPackages = (folders: readonly RepoPath[], read: ReadText) => {
  const held: HeldPackage[] = [];
  const unusable: ShownWords[] = [];
  for (const folder of folders) {
    const json = readJson(read, repoPathSchema.parse(`${folder}/package.json`), z.unknown());
    if (json.kind === "read") {
      held.push({ folder, limit: limitsWith(overridesOf(json.value)).folderEntries });
    } else {
      unusable.push(shownWords(`✗ ${json.why}`));
    }
  }
  return { held, unusable };
};

export const folderSizesRun = (argv: readonly unknown[], portsAt: PortsAt): CheckReport => {
  if (argv.length > 1) return unable([USAGE]);
  const { readText, listPaths } = portsAt(folderPathSchema.parse(argv[0] ?? "."));
  const paths = listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const list = readJson(readText, LIST_FILE, listSchema);
  if (list.kind === "unusable") return unable([shownWords(`✗ ${list.why}`)]);
  const { held, unusable } = heldPackages(packagesIn(paths), readText);
  return unusable.length > 0
    ? unable(unusable)
    : sizesReport(folderSizesOf(paths, held), list.value.oversized);
};
