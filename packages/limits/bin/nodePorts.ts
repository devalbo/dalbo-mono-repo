import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { PortsAt } from "../src/ports.ts";
import { repoPathSchema } from "../src/report.ts";

/**
 * Node's ports for the checks (slice-017, Design 3): a file's text from the root, and the files git
 * tracks or would there (untracked, not ignored), each still on disk, so a move in progress is
 * measured where it lands. The one place the checks run git.
 */
export const nodePortsAt: PortsAt = (given) => {
  const root = resolve(given);
  return {
    readText: (path) => {
      const at = join(root, path);
      return existsSync(at) ? readFileSync(at, "utf8") : null;
    },
    listPaths: () => {
      const listed = spawnSync(
        "git",
        ["ls-files", "--cached", "--others", "--exclude-standard", "--", "."],
        { cwd: root, encoding: "utf8" },
      );
      if (listed.status !== 0) return null;
      const paths = listed.stdout.split("\n").filter((path) => path !== "");
      return [...new Set(paths)]
        .filter((path) => existsSync(join(root, path)))
        .map((path) => repoPathSchema.parse(path));
    },
  };
};
