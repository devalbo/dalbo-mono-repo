import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { LIMITS, limitsWith } from "#src/limitsApproved/limits.ts";
import type { Limits, Most, Overrides } from "#src/limitsApproved/limits.ts";

/**
 * The lint's rules for the style guide's limits (slice-017, Design 2), from bfg-mono-repo's
 * oxlint-config `limitRules.ts` and `compose.ts`'s `limitOverrides` at 7ce6e0d, cut to the two
 * limits the lint holds: a file's lines and a function's lines. A folder's entries are the
 * folder-sizes check's, not the lint's. Each rule is written with every option at oxlint's default
 * but `max`, so what was held by `pedantic`'s defaults is held as it was.
 */

/** A package's folder, from the repo's root, as pnpm-workspace.yaml's globs find it. */
export const packageFolderSchema = defaultBranded("PackageFolder", z.string().min(1)).schema();
export type PackageFolder = Inferred<typeof packageFolderSchema>;

/** Files, as a block of the lint's config names them. */
const fileGlobSchema = defaultBranded("LintedFiles", z.string().min(1)).schema();
type FileGlob = Inferred<typeof fileGlobSchema>;

/** How a file's or a function's lines are counted. */
interface LinesOptions {
  readonly max: Most;
  readonly skipBlankLines: boolean;
  readonly skipComments: boolean;
}
/** `max-lines`, as oxlint takes it: a level, and its options. */
type MaxLines = ["error", LinesOptions];

/** `max-lines-per-function`, as oxlint takes it. */
type MaxFunctionLines = ["error", LinesOptions & { readonly IIFEs: boolean }];

/** The two limit rules, as oxlint's config takes them: a type, so it fits its map of rules. */
export type LimitRules = {
  readonly "max-lines": MaxLines;
  readonly "max-lines-per-function": MaxFunctionLines;
};

/** The two limit rules, each set from `limits`. */
export const limitRules = (limits: Limits): LimitRules => ({
  "max-lines": ["error", { max: limits.fileLines, skipBlankLines: false, skipComments: false }],
  "max-lines-per-function": [
    "error",
    { max: limits.functionLines, skipBlankLines: false, skipComments: false, IIFEs: false },
  ],
});

/** The style guide's limit rules, for every file. */
export const sharedLimitRules = (): LimitRules => limitRules(LIMITS);

/** A package, by its folder, and the overrides its package.json gives. */
export interface PackageLimits {
  readonly folder: PackageFolder;
  readonly overrides: Overrides;
}

/** A package's own limit rules, for its files. */
export interface LimitOverride {
  readonly files: FileGlob[];
  readonly rules: LimitRules;
}

/** The limit rules of each package that overrides any, for its files; none for the rest. */
export const limitOverrides = (packages: readonly PackageLimits[]): LimitOverride[] =>
  packages
    .filter(({ overrides }) => Object.keys(overrides).length > 0)
    .map(({ folder, overrides }) => ({
      files: [fileGlobSchema.parse(`${folder}/**`)],
      rules: limitRules(limitsWith(overrides)),
    }));
