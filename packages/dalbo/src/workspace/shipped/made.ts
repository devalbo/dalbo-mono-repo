import type { FilePath } from "dalbo-facts";
import { byteOrder } from "#src/adapters/node/committedFiles.ts";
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
    files
      .toSorted((a, b) => byteOrder(a.path, b.path))
      .map(async ({ path, bytes }) => [path, await blobOf("SHA-256", bytes)]),
  );
  const all = JSON.stringify({ files: hashed, lockfile: await blobOf("SHA-256", lockfile) });
  return builtContentSchema.parse(await blobOf("SHA-256", new TextEncoder().encode(all)));
};

/** Where what's built stands: by the check a source has, or a lockfile that isn't committed (Design 9). None in no checkout. */
export const builtFromOf = (landed: Landed, lockfileCommitted: boolean): BuiltFrom | null => {
  if (landed.is === "not-a-checkout") return null;
  if (landed.is === "not-landed") return landed.why === "commit" ? "not-on-main" : "uncommitted";
  return lockfileCommitted ? "landed" : "uncommitted";
};
