import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { repoPathSchema } from "#src/report.ts";
import { packageNameSchema } from "#src/limitsApproved/check.ts";

/**
 * Every package, and what each may depend on (slice-031b): `folder` where it is, `uses` every package of this repo in
 * its `dependencies`, `node` whether its `src/` may use `node:*`. A package is added here in the commit that makes it.
 * `built`, where it's installed in other repos as one build with ours inside it: no other repo can find ours, so they're in its
 * `devDependencies` (slice-078).
 */

/** One package's row. */
const ruleSchema = z.strictObject({
  name: packageNameSchema,
  folder: repoPathSchema,
  uses: z.array(packageNameSchema),
  node: z.boolean(),
  built: z.boolean().default(false),
});
export type PackageRule = Inferred<typeof ruleSchema>;

/** Git's package, named here once. */
const GIT = "dalbo-version-control-git";

export const PACKAGE_RULES: readonly PackageRule[] = z.array(ruleSchema).parse([
  { name: "dalbo-brands", folder: "packages/brands", uses: [], node: false },
  {
    name: "dalbo-limits",
    folder: "packages/limits",
    uses: ["dalbo-brands", "dalbo-facts", "dalbo-version-control", GIT],
    node: false,
  },
  {
    name: "dalbo-codemods",
    folder: "packages/codemods",
    uses: ["dalbo-brands", "dalbo-facts", "dalbo-limits", "dalbo-version-control", GIT],
    node: true,
  },
  {
    name: "dalbo-shared-dalbo-folder",
    folder: "packages/shared-dalbo-folder",
    uses: ["dalbo-brands"],
    node: true,
  },
  {
    name: "dalbo-vitest-preset",
    folder: "packages/vitest-preset",
    uses: [
      "dalbo-brands",
      "dalbo-facts",
      "dalbo-shared-dalbo-folder",
      "dalbo-version-control",
      GIT,
    ],
    node: true,
  },
  { name: "dalbo-facts", folder: "packages/facts", uses: ["dalbo-brands"], node: false },
  {
    name: "dalbo-lint",
    folder: "packages/lint",
    uses: ["dalbo-brands", "dalbo-facts", "dalbo-limits", "dalbo-version-control", GIT],
    node: true,
  },
  {
    name: "dalbo-store-evolu",
    folder: "packages/store-evolu",
    uses: ["dalbo-brands", "dalbo-facts", "dalbo-store-interface"],
    node: true,
  },
  {
    name: "dalbo-store-json",
    folder: "packages/store-json",
    uses: ["dalbo-brands", "dalbo-facts", "dalbo-store-interface"],
    node: false,
  },
  // What's asked of a store, and no store: each of the three names it, to give it (slice-062a).
  {
    name: "dalbo-store-interface",
    folder: "packages/store-interface",
    uses: ["dalbo-brands", "dalbo-facts"],
    node: false,
  },
  {
    name: "dalbo-store-sqlite",
    folder: "packages/store-sqlite",
    uses: ["dalbo-brands", "dalbo-facts", "dalbo-store-interface"],
    node: true,
  },
  // The stores together, as one: given its stores, and knowing none of their packages (slice-062f).
  {
    name: "dalbo-store-combined",
    folder: "packages/store-combined",
    uses: ["dalbo-brands", "dalbo-facts", "dalbo-store-interface"],
    node: false,
  },
  // What's asked of version control, and no system: git's package answers it, and only what puts the two together names that (slice-066).
  {
    name: "dalbo-version-control",
    folder: "packages/version-control",
    uses: ["dalbo-brands", "dalbo-facts"],
    node: false,
  },
  {
    name: GIT,
    folder: "packages/version-control-git",
    uses: ["dalbo-brands", "dalbo-facts", "dalbo-version-control"],
    node: true,
  },
  {
    name: "dalbo",
    folder: "packages/dalbo",
    uses: [
      "dalbo-brands",
      "dalbo-facts",
      "dalbo-shared-dalbo-folder",
      "dalbo-store-combined",
      "dalbo-store-evolu",
      "dalbo-store-interface",
      "dalbo-store-json",
      "dalbo-store-sqlite",
      "dalbo-version-control",
      GIT,
    ],
    node: true,
    built: true,
  },
  // The stores' tests together, with no `src/`: no row uses it.
  {
    name: "dalbo-store-tests",
    folder: "packages/store-tests",
    uses: [
      "dalbo",
      "dalbo-brands",
      "dalbo-facts",
      "dalbo-store-combined",
      "dalbo-store-evolu",
      "dalbo-store-interface",
      "dalbo-store-json",
      "dalbo-store-sqlite",
    ],
    node: true,
  },
]);

/** The one package of this repo that may be in another's `devDependencies`: the tests' settings. */
export const TESTS_ONLY = packageNameSchema.parse("dalbo-vitest-preset");
