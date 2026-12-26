import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { packageNameSchema } from "../limitsApproved/check.ts";
import type { PackageName } from "../limitsApproved/check.ts";
import { failing, passing, repoPathSchema } from "../report.ts";
import type { CheckReport, RepoPath } from "../report.ts";
import { HERE, LOCAL } from "./manifest.ts";
import type { Listed, Manifest } from "./manifest.ts";
import { ringLines } from "./rings.ts";
import { TESTS_ONLY } from "./rules.ts";
import type { PackageRule } from "./rules.ts";
import { listedIn, versionLines } from "./versions.ts";

/**
 * package-rules (slice-031b, case 2): each package's package.json depends on the packages of this repo its row in
 * `PACKAGE_RULES` names, no more and no fewer, so a store can't come to use another, or `dalbo`, by a line added there.
 * moon reruns a package's checks for its direct dependencies alone, so each one it uses has to be named.
 */

/** A package as it is: its folder, and its package.json. */
export interface PackageAsIs {
  readonly folder: RepoPath;
  readonly manifest: Manifest;
}

/** The packages of this repo in `listed`: by name, or by a range that reaches one. */
const localIn = (listed: Listed, names: readonly PackageName[]): readonly PackageName[] =>
  Object.entries(listed)
    .filter(([name, range]) => LOCAL.test(range) || names.some((known) => known === name))
    .map(([name]) => packageNameSchema.parse(name));

const differing = (
  { folder, manifest }: PackageAsIs,
  rule: PackageRule,
  names: readonly PackageName[],
): readonly ShownWords[] => {
  const { dependencies, optionalDependencies, peerDependencies, devDependencies } = manifest;
  const used = localIn({ ...dependencies, ...optionalDependencies, ...peerDependencies }, names);
  return [
    ...(folder === rule.folder
      ? []
      : [`✗ ${rule.name} is in ${folder}, and its row in PACKAGE_RULES says ${rule.folder}`]),
    ...used
      .filter((name) => !rule.uses.includes(name))
      .map((name) => `✗ ${folder} depends on ${name}, which its row in PACKAGE_RULES hasn't`),
    ...rule.uses
      .filter((name) => !used.includes(name))
      .map((name) => `✗ ${folder} doesn't depend on ${name}, which its row in PACKAGE_RULES has`),
    ...localIn(devDependencies, names)
      .filter((name) => name !== TESTS_ONLY)
      .map((name) => `✗ ${folder} has ${name} in devDependencies: only ${TESTS_ONLY} may be there`),
    ...listedIn(manifest).flatMap((listed) =>
      localIn(listed, names)
        .filter((name) => listed[name] !== HERE)
        .map(
          (name) => `✗ ${folder} has ${name} by ${String(listed[name])}: one of ours is by ${HERE}`,
        ),
    ),
  ].map((line) => shownWords(line));
};

/**
 * Every package against its row, and every row against a package; then the rows against one another, and each library's
 * version in every package.json, the root's among them.
 */
export const packageRulesReport = (
  packages: readonly PackageAsIs[],
  rules: readonly PackageRule[],
  root: Manifest,
): CheckReport => {
  const names = [
    ...new Set([...rules.map(({ name }) => name), ...packages.map((each) => each.manifest.name)]),
  ];
  const lines = [
    ...packages.flatMap((each) => {
      const rule = rules.find(({ name }) => name === each.manifest.name);
      return rule === undefined
        ? [shownWords(`✗ ${each.folder} (${each.manifest.name}) has no row in PACKAGE_RULES`)]
        : differing(each, rule, names);
    }),
    ...rules
      .filter(({ name }) => !packages.some((each) => each.manifest.name === name))
      .map(({ name, folder }) =>
        shownWords(`✗ PACKAGE_RULES has ${name}, and no package is in ${folder}`),
      ),
    ...ringLines(rules),
    ...versionLines([
      { at: repoPathSchema.parse("the root"), manifest: root },
      ...packages.map(({ folder, manifest }) => ({ at: folder, manifest })),
    ]),
  ];
  return lines.length === 0
    ? passing(
        shownWords(`package-rules ✓: ${String(packages.length)} packages, each as its row says`),
      )
    : failing([...lines, shownWords(`package-rules ✗: ${String(lines.length)} refused`)]);
};
