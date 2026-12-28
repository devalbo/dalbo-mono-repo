import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { DevCheckType } from "./checkList.contract.ts";

/**
 * slice-047e: any check over any part of the code. By cl-albo1, 2026-12-28, the first version. In `packages/vitest-preset/src/daily/`, but
 * `codeAreaSchema`, which goes in `dalbo-limits`, beside `PACKAGE_RULES`, each of whose rows gains one.
 */

/** Which part of the project a package is of. Each has one. */
export const codeAreaSchema = defaultBranded(
  "CodeArea",
  z.enum(["core", "stores", "app", "tooling"]),
).schema();
export type CodeArea = Inferred<typeof codeAreaSchema>;

/** How far a check can be narrowed, on its row of the list: to a package, or not at all. A test holds each to moon's files. */
export const narrowsToSchema = defaultBranded(
  "CheckNarrowsTo",
  z.enum(["package", "whole"]),
).schema();
export type NarrowsTo = Inferred<typeof narrowsToSchema>;

export const packageNamedSchema = defaultBranded(
  "PackageNamed",
  z.string().regex(/^[a-z][a-z0-9-]*$/u),
).schema();
/** A folder from the repo's root: it has a slash, which no area or package has. */
export const folderTypedSchema = defaultBranded(
  "FolderTyped",
  z.string().regex(/^(?!\/|\.{1,2}\/)[\w.-]+(?:\/[\w.-]+)+$/u),
).schema();

/** Where: what was typed after `--in`, once it's known to be there. A path that's a package's folder is that `package`; `docs/dalbo/features` is `of` dalbo. */
export const whereSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("area"), area: codeAreaSchema }),
  z.strictObject({ is: z.literal("package"), package: packageNamedSchema }),
  z.strictObject({ is: z.literal("folder"), folder: folderTypedSchema, of: packageNamedSchema }),
]);
export type Where = Inferred<typeof whereSchema>;

type Packages = readonly Inferred<typeof packageNamedSchema>[];
/** A package a check is run on. Its own `folders`: the tests under these or that import from them, coverage not judged; null for the whole of it. */
export interface PackageOver {
  readonly package: Inferred<typeof packageNamedSchema>;
  readonly folders: readonly Inferred<typeof folderTypedSchema>[] | null;
}
/** One check as it'll be run. */
export type CheckOver = { readonly check: DevCheckType } & (
  | {
      readonly over: "packages";
      readonly packages: readonly PackageOver[];
      /** Every other package that has the check, those that use what was asked for first. */
      readonly leavesOut: Packages;
    }
  /** It looks at the repo at once, asked for or not. */
  | { readonly over: "whole-repo" }
  /** It has no task in the place asked: said, never started, and never passed. */
  | { readonly over: "nothing-there" }
);

/** Every check of the list is in one of the two. All of `checks` at `nothing-there`, and it's refused. */
export interface Narrowed {
  readonly checks: readonly CheckOver[];
  readonly leavesOut: readonly DevCheckType[];
}
export type NarrowedTo = (checks: readonly DevCheckType[], where: readonly Where[]) => Narrowed;

export const narrowRefusalSchema = z.enum([
  "NO_SUCH_PLACE",
  "NO_SUCH_CHECK",
  "STEP_AND_CHECKS",
  "NOTHING_THERE",
]);
export type NarrowRefusal = Inferred<typeof narrowRefusalSchema>;
