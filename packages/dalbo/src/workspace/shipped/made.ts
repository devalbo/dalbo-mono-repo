import { type Commit, commitSchema, type FilePath, type FileText } from "dalbo-facts";
import { inByteOrderBy } from "dalbo-version-control";
import type { Landed } from "#src/adapters/ports.ts";
import { blobOf } from "#src/recording/conditions.ts";
import { type BuiltContent, builtContentSchema, type BuiltFrom } from "./build.contract.ts";

/** Bytes, as Web Crypto takes them. */
type Bytes = Parameters<typeof blobOf>[1];

/** A file of a build, its path from `dist/`. */
export interface BuiltFile {
  readonly path: FilePath;
  readonly bytes: Bytes;
}

/**
 * What a build holds, as one hash (slice-045b, Design 5): each file's path and its own hash, by path, then the lockfile's.
 * Who built it, when and from which commit aren't in it, so the same source gives the same one.
 */
export const contentOf = async (
  files: readonly BuiltFile[],
  lockfile: Bytes,
): Promise<BuiltContent> => {
  const hashed = await Promise.all(
    inByteOrderBy(files, ({ path }) => path).map(async ({ path, bytes }) => {
      const blob = await blobOf("SHA-256", bytes);
      return [path, blob];
    }),
  );
  const lockfileBlob = await blobOf("SHA-256", lockfile);
  const all = JSON.stringify({ files: hashed, lockfile: lockfileBlob });
  const content = await blobOf("SHA-256", new TextEncoder().encode(all));
  return builtContentSchema.parse(content);
};

/** The commit git writes in `archived.txt` as it makes an archive, which has no git to ask (slice-078); null in a checkout, where the file is as it's kept. */
export const archivedAt = (text: FileText): Commit | null =>
  commitSchema.safeParse(text.trim()).data ?? null;

/** Who says which commit is built: git's archive, or git itself. Else why nobody can. */
export type SaysCommit =
  | { readonly is: "archive"; readonly commit: Commit }
  | { readonly is: "checkout" }
  | { readonly is: "filled-in-here" }
  | { readonly is: "nobody" };

/**
 * Git alone fills that file in, as it makes an archive, so one that's filled in where git's top folder is this repo's root was written by
 * something else, and isn't believed. Anywhere else git isn't asked: it could answer for the repo dalbo is installed in (slice-002e1, Design 8).
 */
export const saysCommit = (
  archived: Commit | null,
  top: FilePath | null,
  root: FilePath,
): SaysCommit => {
  const isCheckout = top === root;
  if (archived !== null)
    return isCheckout ? { is: "filled-in-here" } : { is: "archive", commit: archived };
  return { is: isCheckout ? "checkout" : "nobody" };
};

/** Where what's built stands: by the check a source has, or a lockfile that isn't committed (Design 9). None in no checkout. */
export const builtFromOf = (landed: Landed, lockfileCommitted: boolean): BuiltFrom | null => {
  if (landed.is === "not-a-checkout") return null;
  if (landed.is === "not-landed") return landed.why === "commit" ? "not-on-main" : "uncommitted";
  return lockfileCommitted ? "landed" : "uncommitted";
};
