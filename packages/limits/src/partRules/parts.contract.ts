import { defaultBranded, type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { z } from "zod";
import { packageNameSchema } from "#src/limitsApproved/check.ts";
import type { CheckReport } from "#src/report.ts";
import { repoPathSchema } from "#src/report.ts";

/**
 * slice-063: which packages each part of `dalbo` may use, in one table. By cl-albo1, 2026-12-28. The list of files that went against it is gone since slice-062c.
 * In `packages/limits/src/partRules/`, beside PACKAGE_RULES, which says the same of a whole package.
 */

/** A package a part may not use, and what to do in its place: said wherever it's used. */
const notHereSchema = z.strictObject({
  packages: z.array(packageNameSchema).min(1),
  instead: nonEmptyFreeText("what to use in place of a package a part may not"),
});

/** One file, by its whole path, and why nothing else would do. One with no such import fails. */
export const workedOutSchema = z.strictObject({
  file: repoPathSchema,
  why: nonEmptyFreeText("why its path can only be worked out"),
});

/** A part of a package: a folder of its source, till it's a package of its own. */
export const partRuleSchema = z.strictObject({
  folder: repoPathSchema,
  /** Every package of this repo it may use. */
  uses: z.array(packageNameSchema),
});
export type PartRule = Inferred<typeof partRuleSchema>;

/**
 * The table, and what's said of the packages kept from some. A file is in the row with the longest folder that holds it, so a row may be a
 * whole package's; the packages looked at are those with a row.
 */
export const partTableSchema = z.strictObject({
  parts: z
    .array(partRuleSchema)
    .min(1)
    .refine(
      (parts) => new Set(parts.map(({ folder }) => folder)).size === parts.length,
      "a folder has one row",
    ),
  kept: z.array(notHereSchema),
  /** The files that may import by a path they work out, as one that loads whichever build is in use. */
  mayWorkOut: z.array(workedOutSchema),
});
export type PartTable = Inferred<typeof partTableSchema>;

const placeSchema = defaultBranded("ImportPlace", z.int().positive()).schema();

const placeInSource = { file: repoPathSchema, line: placeSchema };

/** One use the lint found: of a package by its name, or of something that can't be told. */
export const packageUseSchema = z.discriminatedUnion("is", [
  /** An import, a type's and `import()`'s too; or, for a package that's `kept`, any string that names it or a path into it. */
  z.strictObject({ is: z.literal("used"), ...placeInSource, uses: packageNameSchema }),
  /** `export … from` it: the file that takes from this one would go unseen. */
  z.strictObject({ is: z.literal("passed-on"), ...placeInSource, uses: packageNameSchema }),
  /** An import by a name that's worked out, `createRequire` had at all among them (cl-vk7/814), or by a path that leaves its own package: refused, but the first in a file of `mayWorkOut`. */
  z.strictObject({
    is: z.literal("untold"),
    ...placeInSource,
    by: z.enum(["worked-out", "leaves-its-package"]),
  }),
]);
export type PackageUse = Inferred<typeof packageUseSchema>;

/** What the lint found, and every file it was asked of. */
export interface LookedAt {
  readonly found: readonly PackageUse[];
  readonly held: readonly Inferred<typeof repoPathSchema>[];
}

/** What was looked at, judged. */
export type PartRulesReport = (looked: LookedAt, table: PartTable) => CheckReport;

const STORES = [
  "dalbo-store-combined",
  "dalbo-store-evolu",
  "dalbo-store-json",
  "dalbo-store-sqlite",
];
/** What's asked of a store is `dalbo-store-interface`'s since slice-062a, so every part may use it (cl-vk7/813); and what's asked of version control, `dalbo-version-control`'s (slice-066). */
const COMMON = ["dalbo-brands", "dalbo-facts", "dalbo-store-interface", "dalbo-version-control"];
const GIT = "dalbo-version-control-git";

/** The table as it starts: the stores are put together in `adapters`, and nowhere else; and git is, there and in `bin`. */
export const PART_TABLE: PartTable = partTableSchema.parse({
  parts: [
    { folder: "packages/dalbo/bin", uses: [...COMMON, GIT] },
    {
      folder: "packages/dalbo/src/adapters",
      uses: [...COMMON, ...STORES, GIT, "dalbo-shared-dalbo-folder"],
    },
    { folder: "packages/dalbo/src/catalog", uses: COMMON },
    { folder: "packages/dalbo/src/cli", uses: COMMON },
    { folder: "packages/dalbo/src/commands", uses: COMMON },
    { folder: "packages/dalbo/src/commits", uses: COMMON },
    { folder: "packages/dalbo/src/facts", uses: COMMON },
    { folder: "packages/dalbo/src/pages", uses: COMMON },
    { folder: "packages/dalbo/src/poll", uses: COMMON },
    { folder: "packages/dalbo/src/recording", uses: COMMON },
    { folder: "packages/dalbo/src/secrets", uses: COMMON },
    { folder: "packages/dalbo/src/sliks", uses: COMMON },
    { folder: "packages/dalbo/src/workspace", uses: COMMON },
    // Given its stores: it knows none of their packages (slice-062f).
    {
      folder: "packages/store-combined/src",
      uses: ["dalbo-brands", "dalbo-facts", "dalbo-store-interface"],
    },
  ],
  mayWorkOut: [
    {
      file: "packages/dalbo/bin/here.ts",
      why: "it loads whichever dalbo is in use, the one built or this folder's source (slice-045d)",
    },
  ],
  kept: [
    {
      packages: STORES,
      instead:
        "a store is reached by dalbo-store-interface, through the ports packages/dalbo/src/adapters gives: what the interface hasn't, add to it",
    },
    {
      packages: [GIT],
      instead:
        "version control is asked through dalbo-version-control, by what the context gives: what it hasn't, add to it",
    },
  ],
});
