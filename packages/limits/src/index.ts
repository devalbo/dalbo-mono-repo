/**
 * dalbo-limits: the style guide's size limits, typed once, and the two checks that hold them
 * (slice-017). Copied from bfg-mono-repo's @brute-force-games/limits and its tooling's
 * folder-sizes and limits-approved at 7ce6e0d; the slice numbers its comments name are bfg's.
 */
export {
  LIMITS,
  limitsWith,
  overridesOf,
  overridesSchema,
  packageJsonSchema,
} from "#src/limitsApproved/limits.ts";
export type { Limits, Most } from "#src/limitsApproved/limits.ts";
export { limitOverrides, packageFolderSchema, sharedLimitRules } from "#src/lint/limitRules.ts";
export { PACKAGE_RULES } from "#src/packageRules/rules.ts";
export { packagesIn } from "#src/folderSizes/sizes.ts";
export { asked, commitAt, gitPrintedSchema } from "#src/commitMessages/onBranch.ts";
export type { AskGit } from "#src/commitMessages/onBranch.ts";
export type { GitAt } from "#src/commitMessages/command.ts";
export { fileTextSchema, readJson } from "#src/reading/ports.ts";
export type { FileText, JsonHeld, JsonRead, Ports, PortsAt, ReadText } from "#src/reading/ports.ts";
export { failing, folderPathSchema, passing, repoPathSchema, unable } from "./report.ts";
export type { CheckReport, FolderPath, RepoPath } from "./report.ts";
export type { PackageLimits } from "#src/lint/limitRules.ts";
export {
  READONLY_COLLECTIONS,
  READONLY_PARAMETERS,
  SECTIONS_TO_CLEAR,
} from "#src/lint/readonlyTypes.ts";
