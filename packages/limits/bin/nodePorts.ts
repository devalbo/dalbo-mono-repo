import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { VersionControlFailedError } from "dalbo-version-control";
import { fileTextSchema } from "#src/reading/ports.ts";
import type { PortsAt } from "#src/reading/ports.ts";
import { type FolderPath, folderPathSchema, type RepoPath, repoPathSchema } from "#src/report.ts";
import { versions } from "./versions.ts";

/**
 * Node's ports for the checks (slice-017, Design 3): a file's text from the root, and the files version control keeps or would there
 * (new, not ignored), each still on disk, so a move in progress is measured where it lands.
 */

const pathsIn = async (root: FolderPath): Promise<readonly RepoPath[] | null> => {
  try {
    const kept = await versions.folder.files(filePathSchema.parse(root));
    return kept
      .filter((path) => existsSync(join(root, path)))
      .map((path) => repoPathSchema.parse(path));
  } catch (error) {
    if (error instanceof VersionControlFailedError) return null;
    throw error;
  }
};

export const nodePortsAt: PortsAt = (given) => {
  const root = folderPathSchema.parse(resolve(given));
  return {
    readText: (path) => {
      const at = join(root, path);
      return existsSync(at) ? fileTextSchema.parse(readFileSync(at, "utf8")) : null;
    },
    listPaths: () => pathsIn(root),
  };
};
