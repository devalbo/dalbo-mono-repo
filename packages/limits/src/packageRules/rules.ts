import type { RepoPath } from "../report.ts";
import { repoPathSchema } from "../report.ts";
import { type PackageName, packageNameSchema } from "../limitsApproved/check.ts";

/**
 * Every package, and what each may depend on (slice-031b): `folder` where it is, `uses` every package of this repo in
 * its `dependencies`, `node` whether its `src/` may use `node:*`. A package is added here in the commit that makes it.
 */

/** One package's row. */
export interface PackageRule {
  readonly name: PackageName;
  readonly folder: RepoPath;
  readonly uses: readonly PackageName[];
  readonly node: boolean;
}

const rule = (
  name: unknown,
  folder: unknown,
  uses: readonly unknown[],
  node: boolean,
): PackageRule => ({
  name: packageNameSchema.parse(name),
  folder: repoPathSchema.parse(`packages/${String(folder)}`),
  uses: uses.map((used) => packageNameSchema.parse(used)),
  node,
});

export const PACKAGE_RULES: readonly PackageRule[] = [
  rule("dalbo-brands", "brands", [], false),
  rule("dalbo-limits", "limits", ["dalbo-brands"], false),
  rule("dalbo-shared-dalbo-folder", "shared-dalbo-folder", ["dalbo-brands"], true),
  rule("dalbo-vitest-preset", "vitest-preset", ["dalbo-brands", "dalbo-shared-dalbo-folder"], true),
  rule("dalbo-facts", "facts", ["dalbo-brands"], false),
  rule("dalbo-lint", "lint", ["dalbo-brands", "dalbo-facts", "dalbo-limits"], true),
  rule("dalbo-store-evolu", "store-evolu", ["dalbo-brands", "dalbo-facts"], true),
  rule("dalbo-store-json", "store-json", ["dalbo-brands", "dalbo-facts"], false),
  // What's asked of a store, and no store: the JSON store and Evolu's name it once they give it (slice-062a).
  rule("dalbo-store-interface", "store-interface", ["dalbo-brands", "dalbo-facts"], false),
  rule("dalbo-store-sqlite", "store-sqlite", ["dalbo-brands", "dalbo-facts", "dalbo-store-interface"], true),
  rule(
    "dalbo",
    "dalbo",
    ["dalbo-brands", "dalbo-facts", "dalbo-store-evolu", "dalbo-store-interface", "dalbo-store-json", "dalbo-store-sqlite"],
    true,
  ),
  // The stores' tests together, with no `src/`: no row uses it.
  rule(
    "dalbo-store-tests",
    "store-tests",
    [
      "dalbo",
      "dalbo-brands",
      "dalbo-facts",
      "dalbo-store-evolu",
      "dalbo-store-json",
      "dalbo-store-sqlite",
    ],
    true,
  ),
];

/** The one package of this repo that may be in another's `devDependencies`: the tests' settings. */
export const TESTS_ONLY = packageNameSchema.parse("dalbo-vitest-preset");
