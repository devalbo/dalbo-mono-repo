import { enableCompileCache } from "node:module";
import { join } from "node:path";
import type { CompileCacheOn } from "../../src/adapters/node/compileCache.contract.ts";

/** Put in by a build. Asked here by itself, since this file loads nothing but `node:`. */
declare const DALBO_BUILT: true | undefined;

/**
 * Turns Node's compile cache on in `node_modules/.cache/dalbo`, in dalbo's own package (slice-031c), so a start doesn't
 * take the types off, and compile again, what hasn't changed. Each worktree has its own, and git ignores it. Node keys each entry by the
 * file's own text, so an edit is never run as it was. Where it can't be used, Node says so to this and nobody else, and
 * dalbo goes on without; `NODE_DISABLE_COMPILE_CACHE=1` turns it off.
 *
 * It loads `node:` alone, the type being gone by then: what this file loads isn't cached.
 */
export const compileCacheOn: CompileCacheOn = () => {
  // A build's is beside `dist/`, never in it: what's hashed is what's run (slice-045b, Design 4).
  const beside = typeof DALBO_BUILT === "undefined" ? ["..", ".."] : ["..", "..", ".."];
  enableCompileCache(join(import.meta.dirname, ...beside, "node_modules", ".cache", "dalbo"));
};
