import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { gitListSchema, pathsIn } from "#src/reading/gitList.ts";
import { fileTextSchema } from "#src/reading/ports.ts";
import type { PortsAt } from "#src/reading/ports.ts";

/**
 * Node's ports for the checks (slice-017, Design 3): a file's text from the root, and the files git
 * tracks or would there (untracked, not ignored), each still on disk, so a move in progress is
 * measured where it lands. The one place these checks run git.
 */
export const nodePortsAt: PortsAt = (given) => {
  const root = resolve(given);
  return {
    readText: (path) => {
      const at = join(root, path);
      return existsSync(at) ? fileTextSchema.parse(readFileSync(at, "utf8")) : null;
    },
    listPaths: () => {
      const listed = spawnSync(
        "git",
        ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "."],
        // A repo's names pass spawnSync's 1 MB unless it's told otherwise, as scrubCheck's call has it.
        { cwd: root, encoding: "utf8", maxBuffer: Number.POSITIVE_INFINITY },
      );
      if (listed.status !== 0) return null;
      return pathsIn(gitListSchema.parse(listed.stdout)).filter((path) =>
        existsSync(join(root, path)),
      );
    },
  };
};
