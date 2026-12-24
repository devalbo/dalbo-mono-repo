// Copied from bfg-mono-repo, tooling/scripts/src/packages/conventionWorkspace.ts, at 7ce6e0de020e62c8178cee8010aaeb97934e9b3f.
import type { CheckReport } from "#src/lintDisables/check.ts";
import { reasonWords } from "#src/parts.ts";
import { readWorkspace } from "#src/workspace/workspace.ts";
import type { Workspace } from "#src/workspace/workspace.ts";
import type { ConventionFinding } from "./conventionFindings.ts";
import { reactGlobsIn } from "./conventionLint.ts";
import { presetFindings } from "./conventionPresets.ts";
import type { PackagePresets } from "./conventionPresets.ts";
import { presetsIn, tsconfigsOf } from "./conventionReading.ts";
import type { Glob } from "./conventionReading.ts";
import { astroOf, builtByVite, scriptFindings, scriptsOf } from "./conventionScripts.ts";
import { tsconfigFindings } from "./conventionTsconfig.ts";
import type { Presets } from "./conventionTsconfig.ts";

/**
 * config-by-convention over a workspace (roadmap slice-254, piece E): every package but a
 * fixture's, its tsconfigs and scripts, and the root's react preset, each finding, or the lines
 * saying what couldn't be read.
 */

/** One package's findings, the presets its tsconfig.json extends, and what of it couldn't be read. */
interface PackageReading {
  readonly unreadable: CheckReport["lines"];
  readonly presets: PackagePresets;
  readonly findings: readonly ConventionFinding[];
}

/** A workspace package, as the workspace reads it. */
type Package = Workspace["packages"][number];

/** The workspace's findings and the packages it judged, or the report saying what couldn't be read. */
type WorkspaceFindings =
  | {
      readonly kind: "found";
      readonly packages: readonly Package["name"][];
      readonly findings: readonly ConventionFinding[];
    }
  | { readonly kind: "refused"; readonly report: CheckReport };

/** `pkg`'s findings in its tsconfigs and scripts, and the presets its tsconfig.json extends. */
const packageFindings = (root: Glob, pkg: Package, presets: Presets): PackageReading => {
  const readings = tsconfigsOf(root, pkg);
  const read = readings.flatMap((each) =>
    typeof each === "string" ? [] : [tsconfigFindings(each, presets)],
  );
  return {
    unreadable: readings.filter((each) => typeof each === "string"),
    presets: { name: pkg.name, folder: pkg.folder, presets: read[0]?.presets ?? [] },
    findings: [
      ...read.flatMap(({ findings }) => findings),
      ...scriptFindings({
        name: pkg.name,
        folder: pkg.folder,
        published: pkg.visibility === "published",
        vite: builtByVite(root, pkg),
        astro: astroOf(root, pkg),
        scripts: scriptsOf(root, pkg),
      }),
    ],
  };
};

/** Every finding in the workspace at `root`, or the lines saying what couldn't be read. */
const findingsIn = (root: Glob): WorkspaceFindings => {
  const presets = presetsIn(root);
  const react = reactGlobsIn(root);
  const workspace = readWorkspace(root);
  const unreadable = [
    ...workspace.unreadable.map(({ reason }) => `✗ pnpm-workspace.yaml: ${reasonWords(reason)}`),
    ...[presets, react].filter((each) => typeof each === "string"),
  ];
  if (typeof presets === "string" || typeof react === "string" || unreadable.length > 0) {
    return { kind: "refused", report: { passed: false, lines: unreadable } };
  }
  const packages = workspace.packages.filter(
    ({ folder }) => !folder.split("/").includes("fixtures"),
  );
  const each = packages.map((pkg) => packageFindings(root, pkg, presets));
  const lines = each.flatMap(({ unreadable: lost }) => lost);
  return lines.length > 0
    ? { kind: "refused", report: { passed: false, lines } }
    : {
        kind: "found",
        packages: packages.map(({ name }) => name),
        findings: [
          ...each.flatMap(({ findings }) => findings),
          ...presetFindings(
            react,
            each.map(({ presets: own }) => own),
          ),
        ],
      };
};

export type { WorkspaceFindings };
export { findingsIn };
