import { counted, defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { type FileText, type RepoPath, repoPathSchema } from "dalbo-limits";
import { z } from "zod";

/**
 * slice-051: every import out of its folder by its package's name for it, `#src/…`, written by a script. By cl-albo1, 2026-12-28, the second version: a kind of the bucket's more. In
 * `packages/lint/src/imports/`; `pnpm imports:by-name` runs it, by `packages/lint/bin/importsByName.ts`.
 */

/** A slice by its name, `slice-057b`. */
export const sliceNamedSchema = defaultBranded(
  "SliceNamed",
  z.string().regex(/^slice-\d{3}[a-z0-9]*$/u),
).schema();

/**
 * One more of `laterForSchema`'s, slice-023k's: what a check finds is for later till a slice brings it down. `folder-reach` is the first, all its finds.
 */
export const waitsForASliceSchema = z.strictObject({
  is: z.literal("waits-for-a-slice"),
  slice: sliceNamedSchema,
});
export type WaitsForASlice = Inferred<typeof waitsForASliceSchema>;

/** The folders of a package that have a name, each `"#<it>/*.ts": "./<it>/*.ts"` in its `package.json`'s `imports`, where the folder is there. `config-by-convention` holds it. */
export const namedFolderSchema = z.enum(["src", "tests", "shared-test", "bin"]);
export type NamedFolder = Inferred<typeof namedFolderSchema>;

/** A module by its package's name for it. */
export const importByNameSchema = defaultBranded(
  "ImportByName",
  z.string().regex(/^#(?:src|tests|shared-test|bin)\/(?!\.{1,2}\/|.*\/\.{1,2}\/).+\.ts$/u),
).schema();
export type ImportByName = Inferred<typeof importByNameSchema>;

const countSchema = counted("how many imports, or files", z.number().int().nonnegative());

/**
 * A file's text with each import, re-export, `import()` and type's `import()` that leaves its folder, by `../` or into a subfolder by `./`, written by name; and then
 * formatted. Nothing else of it is changed: a path in the same folder, in a string, in a comment or in a `vi.mock` is left. **Null where it doesn't parse.** What it
 * reaches needn't be there: a version from before a merge names files that are gone. One that leaves the package, or goes to no named folder, is in `left`.
 */
export type ByName = (
  file: RepoPath,
  text: FileText,
) => {
  readonly text: FileText;
  readonly written: Inferred<typeof countSchema>;
  readonly left: readonly ShownWords[];
} | null;

/** `pnpm imports:by-name`: each of the packages' files that git lists. A second run writes none. */
export const writtenSchema = z.strictObject({
  imports: countSchema,
  files: countSchema,
  left: z.array(z.strictObject({ file: repoPathSchema, imports: countSchema })),
});
export type Written = Inferred<typeof writtenSchema>;

/**
 * One file a merge left in conflict, in its three versions, each with **the path it had in that version,** as a file that was moved reached the same things by other paths.
 */
export interface InConflict {
  readonly base: { readonly path: RepoPath; readonly text: FileText };
  readonly ours: { readonly path: RepoPath; readonly text: FileText };
  readonly theirs: { readonly path: RepoPath; readonly text: FileText };
}
/**
 * `pnpm imports:by-name --settle`, in a merge that's stopped: `ByName` on all three, and those three merged by git's own `merge-file`. **`settled` where nothing's left between
 * them,** written and added. Where something is, it's a real one: the file is written with that alone marked, not added, and named. It never picks a side.
 */
export type Settle = (
  file: InConflict,
  mergeFile: (ours: FileText, base: FileText, theirs: FileText) => MergedFile,
) => MergedFile;
export type MergedFile =
  | { readonly is: "settled"; readonly text: FileText }
  | { readonly is: "still-in-conflict"; readonly text: FileText };

/** `--settle` with no merge stopped, or a file that doesn't parse in one of its versions, which is left as git left it. */
export const settleRefusalSchema = z.enum(["NO_MERGE", "DOESNT_PARSE"]);
export type SettleRefusal = Inferred<typeof settleRefusalSchema>;

/**
 * What a rule asks of an import: the file in the package that it reaches, `../x.ts` and `#src/x.ts` alike; null for one that's another package's. **The one way a rule
 * of ours finds out,** so none goes blind to a name again: `folder-reach`, `boundaries/entry-exported-in-tests`, and the walk along what a package's entry exports.
 */
export type ReachedBy = (from: RepoPath, source: ShownWords) => RepoPath | null;
