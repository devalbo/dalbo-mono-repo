/**
 * dalbo-limits: the style guide's size limits, typed once, and the two checks that hold them
 * (slice-017). Copied from bfg-mono-repo's @brute-force-games/limits and its tooling's
 * folder-sizes and limits-approved at 7ce6e0d; the slice numbers its comments name are bfg's.
 */
export {
  LIMIT_NAMES,
  LIMITS,
  limitNameSchema,
  limitsWith,
  mostSchema,
  overridesOf,
  overridesSchema,
} from "./limits.ts";
export type { LimitName, Limits, Most, Overrides } from "./limits.ts";
export {
  limitOverrides,
  limitRules,
  packageFolderSchema,
  sharedLimitRules,
} from "./lint/limitRules.ts";
export { packagesIn } from "./folderSizes/sizes.ts";
export { fileTextSchema, readJson } from "./ports.ts";
export type { FileText, JsonRead, ListPaths, Ports, PortsAt, ReadText } from "./ports.ts";
export { failing, folderPathSchema, passing, repoPathSchema } from "./report.ts";
export type { CheckReport, FolderPath, RepoPath } from "./report.ts";
export type { LimitOverride, LimitRules, PackageFolder, PackageLimits } from "./lint/limitRules.ts";
