import { countsOf, shownWords } from "dalbo-brands";
import { packageNameSchema } from "#src/limitsApproved/check.ts";
import type { PackageName } from "#src/limitsApproved/check.ts";
import { failing, passing, repoPathSchema } from "#src/report.ts";
import type { CheckReport, RepoPath } from "#src/report.ts";
import { HERE, LOCAL } from "./manifest.ts";
import type { Listed, Manifest } from "./manifest.ts";
import type { Refusal } from "./refusal.ts";
import { ringsRefused } from "./rings.ts";
import { TESTS_ONLY } from "./rules.ts";
import type { PackageRule } from "./rules.ts";
import { listedIn, versionsRefused } from "./versions.ts";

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

/** Each of ours that's had by anything but the workspace. */
const notByHere = (folder: RepoPath, manifest: Manifest, names: readonly PackageName[]) =>
  listedIn(manifest).flatMap((listed) =>
    localIn(listed, names)
      .filter((name) => listed[name] !== HERE)
      .map((name) => ({
        of: "not-by-workspace",
        line: `✗ ${folder} has ${name} by ${String(listed[name])}: one of ours is by ${HERE}`,
      })),
  );

/** What's installed with a package, wherever it's installed. */
const installedWith = ({
  dependencies,
  optionalDependencies,
  peerDependencies,
}: Manifest): Listed => ({ ...dependencies, ...optionalDependencies, ...peerDependencies });

/** Each of ours in its `devDependencies`, but the tests' settings: what a package that's built has inside it. */
const forItsBuild = ({ devDependencies }: Manifest, names: readonly PackageName[]) =>
  localIn(devDependencies, names).filter((name) => name !== TESTS_ONLY);

/** Each of ours that's in the wrong list: beside a package that's built, or for the tests of one that isn't. */
const inTheWrongList = (
  { folder, manifest }: PackageAsIs,
  { built }: PackageRule,
  names: readonly PackageName[],
) =>
  built
    ? localIn(installedWith(manifest), names).map((name) => ({
        of: "built-and-installed-with-it",
        line: `✗ ${folder} is built with ${name} inside it: it goes in devDependencies, or no other repo can install it`,
      }))
    : forItsBuild(manifest, names).map((name) => ({
        of: "for-its-tests-alone",
        line: `✗ ${folder} has ${name} in devDependencies: only ${TESTS_ONLY} may be there`,
      }));

/** What a package uses against what its row says it does, each way. */
const usesDiffering = (
  { folder, manifest }: PackageAsIs,
  rule: PackageRule,
  names: readonly PackageName[],
) => {
  const used = rule.built ? forItsBuild(manifest, names) : localIn(installedWith(manifest), names);
  return [
    ...used
      .filter((name) => !rule.uses.includes(name))
      .map((name) => ({
        of: "used-and-not-in-its-row",
        line: `✗ ${folder} depends on ${name}, which its row in PACKAGE_RULES hasn't`,
      })),
    ...rule.uses
      .filter((name) => !used.includes(name))
      .map((name) => ({
        of: "in-its-row-and-not-used",
        line: `✗ ${folder} doesn't depend on ${name}, which its row in PACKAGE_RULES has`,
      })),
  ];
};

const differing = (
  each: PackageAsIs,
  rule: PackageRule,
  names: readonly PackageName[],
): readonly Refusal[] => {
  const { folder, manifest } = each;
  return [
    ...(folder === rule.folder
      ? []
      : [
          {
            of: "not-in-its-folder",
            line: `✗ ${rule.name} is in ${folder}, and its row in PACKAGE_RULES says ${rule.folder}`,
          },
        ]),
    ...usesDiffering(each, rule, names),
    ...inTheWrongList(each, rule, names),
    ...notByHere(folder, manifest, names),
  ].map(({ of, line }) => ({ of, in: folder, line: shownWords(line) }));
};

/** Each package against its row, and each row that no package has. */
const againstRows = (
  packages: readonly PackageAsIs[],
  rules: readonly PackageRule[],
): readonly Refusal[] => {
  const names = [
    ...new Set([...rules.map(({ name }) => name), ...packages.map((each) => each.manifest.name)]),
  ];
  return [
    ...packages.flatMap((each) => {
      const rule = rules.find(({ name }) => name === each.manifest.name);
      const { folder, manifest } = each;
      const line = shownWords(`✗ ${folder} (${manifest.name}) has no row in PACKAGE_RULES`);
      return rule === undefined
        ? [{ of: "no-row", in: folder, line }]
        : differing(each, rule, names);
    }),
    ...rules
      .filter(({ name }) => !packages.some((each) => each.manifest.name === name))
      .map(({ name, folder }) => ({
        of: "row-with-no-package",
        in: folder,
        line: shownWords(`✗ PACKAGE_RULES has ${name}, and no package is in ${folder}`),
      })),
  ];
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
  const refused = [
    ...againstRows(packages, rules),
    ...ringsRefused(rules),
    ...versionsRefused([
      { at: repoPathSchema.parse("."), manifest: root },
      ...packages.map(({ folder, manifest }) => ({ at: folder, manifest })),
    ]),
  ];
  return refused.length === 0
    ? passing(
        shownWords(`package-rules ✓: ${String(packages.length)} packages, each as its row says`),
        [],
      )
    : failing(
        [
          ...refused.map(({ line }) => line),
          shownWords(`package-rules ✗: ${String(refused.length)} refused`),
        ],
        countsOf(refused, false),
      );
};
