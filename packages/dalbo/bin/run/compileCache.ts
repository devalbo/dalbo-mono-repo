import { existsSync } from "node:fs";
import { enableCompileCache } from "node:module";
import { dirname, join } from "node:path";
import type { CompileCacheOn } from "#src/adapters/node/compileCache/compileCache.contract.ts";

type Folder = ImportMeta["dirname"];

/** `folder`, and each one up from it. */
const upFrom = (folder: Folder): readonly Folder[] => {
  const up = dirname(folder);
  return up === folder ? [folder] : [folder, ...upFrom(up)];
};

/**
 * dalbo's own package: the first folder up from its bins with a `package.json`, for the source and for a build in its `dist/` alike, so what's hashed of a
 * build is what's run (slices 045b and 045d). A build with none above it has its own folder, two up.
 */
const packageOver = (bins: Folder): Folder =>
  upFrom(bins).find((folder) => existsSync(join(folder, "package.json"))) ?? join(bins, "..", "..");

/**
 * Turns Node's compile cache on in `node_modules/.cache/dalbo`, in dalbo's own package (slice-031c), so a start doesn't
 * take the types off, and compile again, what hasn't changed. Each worktree has its own, and git ignores it. Node keys each entry by the
 * file's own text, so an edit is never run as it was. Where it can't be used, Node says so to this and nobody else, and
 * dalbo goes on without; `NODE_DISABLE_COMPILE_CACHE=1` turns it off.
 *
 * It loads `node:` alone, the type being gone by then: what this file loads isn't cached.
 */
export const compileCacheOn: CompileCacheOn = () => {
  enableCompileCache(join(packageOver(import.meta.dirname), "node_modules", ".cache", "dalbo"));
};
