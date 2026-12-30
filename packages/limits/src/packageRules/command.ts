import { shownWords } from "dalbo-brands";

import { packagesIn } from "#src/folderSizes/sizes.ts";
import { manifestsIn, readJson } from "#src/reading/ports.ts";
import type { PortsAt } from "#src/reading/ports.ts";
import { unable, folderPathSchema, repoPathSchema } from "#src/report.ts";
import type { Argv, CheckReport } from "#src/report.ts";
import { packageRulesReport } from "./check.ts";
import { manifestSchema } from "./manifest.ts";
import type { PackageRule } from "./rules.ts";

/** package-rules, `node packages/limits/bin/packageRules.ts [<root>]` (slice-031b, case 2), over git's list of files. */

export const USAGE = shownWords(
  "usage: node packages/limits/bin/packageRules.ts [<root>] [--json]",
);

export const packageRulesRun = async (
  argv: Argv,
  portsAt: PortsAt,
  rules: readonly PackageRule[],
): Promise<CheckReport> => {
  if (argv.length > 1) return unable([USAGE]);
  const { readText, listPaths } = portsAt(folderPathSchema.parse(argv[0] ?? "."));
  const paths = await listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const { read, unusable } = manifestsIn(packagesIn(paths), readText, manifestSchema);
  const root = readJson(readText, repoPathSchema.parse("package.json"), manifestSchema);
  if (root.kind === "unusable") return unable([...unusable, shownWords(`✗ ${root.why}`)]);
  return unusable.length > 0 ? unable(unusable) : packageRulesReport(read, rules, root.value);
};
