import { packageNameSchema } from "#src/limitsApproved/check.ts";
import type { PackageRule } from "#src/packageRules/rules.ts";
import { repoPathSchema } from "#src/report.ts";
import type { Words } from "#tests/helpers/written.ts";

/** A row of PACKAGE_RULES: a package in the folder of its own name, and what it uses. */
export const rule = (name: Words, ...uses: readonly Words[]): PackageRule => ({
  name: packageNameSchema.parse(name),
  folder: repoPathSchema.parse(`packages/${name}`),
  uses: uses.map((used) => packageNameSchema.parse(used)),
  node: false,
  built: false,
});

/** The same, of a package that's built with ours inside it. */
export const builtRule = (...row: Parameters<typeof rule>): PackageRule => ({
  ...rule(...row),
  built: true,
});
