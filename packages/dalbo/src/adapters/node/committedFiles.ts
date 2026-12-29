import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { CommitUnknownError, inByteOrderBy } from "dalbo-version-control";
import type { Files } from "#src/adapters/filesPort.ts";
import type { Code, CommittedFile } from "#src/adapters/ports.ts";

/**
 * `Code.filesAt` under `TEST_DALBO_STORE_DIR` (slice-012f, answer 8): the files under
 * `<TEST_DALBO_STORE_DIR>.code/<commit>/`, so no scenario runs git. Paths are the repo's.
 */

const under = (folder: FilePath, ...parts: Parameters<typeof join>): FilePath =>
  filePathSchema.parse(join(folder, ...parts));

/** Every file under `path`, a folder walked through `files`, each named from `root`. */
const walked = async (
  files: Files,
  root: FilePath,
  path: FilePath,
): Promise<readonly CommittedFile[]> => {
  const isFolder = await files.isFolder(path);
  if (!isFolder) {
    const text = await files.readText(path);
    return [{ path: filePathSchema.parse(path.slice(root.length + 1)), text }];
  }
  const inside = await files.list(path);
  const each = await Promise.all(inside.map((one) => walked(files, root, one)));
  return each.flat();
};

/** `filesAt` from `<codeFolder>/<commit>/<path>` (answer 8): no folder for the commit, `COMMIT_UNKNOWN`. */
export const folderFilesAt =
  (files: Files, codeFolder: FilePath): Code["filesAt"] =>
  async (_cwd, commit, folder) => {
    const root = under(codeFolder, commit);
    const isKnown = await files.isFolder(root);
    if (!isKnown) throw new CommitUnknownError(commit);
    const path = under(root, folder);
    const isThere = await files.exists(path);
    if (!isThere) return [];
    const found = await walked(files, root, path);
    return inByteOrderBy(found, (file) => file.path);
  };
