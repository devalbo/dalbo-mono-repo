import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { packagesIn } from "#src/folderSizes/sizes.ts";
import { readJson } from "#src/ports.ts";
import type { PortsAt } from "#src/ports.ts";
import { unable, folderPathSchema, repoPathSchema } from "#src/report.ts";
import type { CheckReport } from "#src/report.ts";
import { packageRulesReport } from "./check.ts";
import type { PackageAsIs } from "./check.ts";
import { manifestSchema } from "./manifest.ts";
import type { PackageRule } from "./rules.ts";

/** package-rules, `node packages/limits/bin/packageRules.ts [<root>]` (slice-031b, case 2), over git's list of files. */

export const USAGE = shownWords(
  "usage: node packages/limits/bin/packageRules.ts [<root>] [--json]",
);

export const packageRulesRun = (
  argv: readonly unknown[],
  portsAt: PortsAt,
  rules: readonly PackageRule[],
): CheckReport => {
  if (argv.length > 1) return unable([USAGE]);
  const { readText, listPaths } = portsAt(folderPathSchema.parse(argv[0] ?? "."));
  const paths = listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const packages: PackageAsIs[] = [];
  const unusable: ShownWords[] = [];
  for (const folder of packagesIn(paths)) {
    const at = repoPathSchema.parse(`${folder}/package.json`);
    const manifest = readJson(readText, at, manifestSchema);
    if (manifest.kind === "read") packages.push({ folder, manifest: manifest.value });
    else unusable.push(shownWords(`✗ ${manifest.why}`));
  }
  const root = readJson(readText, repoPathSchema.parse("package.json"), manifestSchema);
  if (root.kind === "unusable") unusable.push(shownWords(`✗ ${root.why}`));
  return root.kind === "unusable" || unusable.length > 0
    ? unable(unusable)
    : packageRulesReport(packages, rules, root.value);
};
