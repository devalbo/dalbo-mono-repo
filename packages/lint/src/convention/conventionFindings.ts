// Copied from bfg-mono-repo, tooling/scripts/src/packages/conventionFindings.ts, at 7ce6e0de020e62c8178cee8010aaeb97934e9b3f.
import type { Inferred } from "@brute-force-games/brands";
import { freeText } from "@brute-force-games/brands";
import { z } from "zod";
import type { ScriptCommand } from "#src/brands.ts";
import type { DependencyName } from "#src/catalog/catalog.ts";
import type { CheckName } from "#src/checks/names.ts";
import type { CheckReport } from "#src/lintDisables/check.ts";
import type { WorkspacePackage } from "#src/workspace/workspacePackage.ts";

/**
 * What config-by-convention finds (roadmap slice-254, piece E; docs/plans/slice-254d-config-by-
 * convention.md): a package's config differing from the conventions, each the rule it breaks and
 * what, in words. The ones a package may be approved for (a compiler option, a script's command)
 * name what an approval matches.
 */

/** Each kind of finding: the two a package may be approved for, then the two it may not. */
const findingKindSchema = z.enum(["compiler-option", "script", "script-missing", "preset"]);
type FindingKind = Inferred<typeof findingKindSchema>;

/** What a finding is about: a compiler option's name, a script's, or a folder's. */
const findingWhatSchema = freeText("the compiler option, script or folder a finding is about");

/** One way a package's config differs from the conventions. */
interface ConventionFinding {
  readonly name: DependencyName;
  readonly folder: WorkspacePackage["folder"];
  readonly kind: FindingKind;
  readonly what: CheckName | Inferred<typeof findingWhatSchema>;
  /** For a script, the command it runs, which an approval names. */
  readonly command?: ScriptCommand;
  readonly words: CheckReport["lines"][number];
}

export type { ConventionFinding, FindingKind };
export { findingWhatSchema };
