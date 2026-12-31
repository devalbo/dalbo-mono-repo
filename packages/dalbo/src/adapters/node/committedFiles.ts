import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { type History, inByteOrderBy } from "dalbo-version-control";
import type { Files } from "#src/adapters/filesPort.ts";

/**
 * `History.filesAt` under `TEST_DALBO_STORE_DIR` (slice-012f, answer 8): the files under
 * `<TEST_DALBO_STORE_DIR>.code/<commit>/`, so no scenario runs git. Paths are the repo's.
 */

const under = (folder: FilePath, ...parts: Parameters<typeof join>): FilePath =>
  filePathSchema.parse(join(folder, ...parts));

type FilesThere = Extract<
  Awaited<ReturnType<History["filesAt"]>>,
  { readonly is: "answered" }
>["answer"];
/** Every file under `path`, a folder walked through `files`, each named from `root`. */
const walked = async (
  files: Files,
  root: FilePath,
  path: FilePath,
): Promise<FilesThere> => {
  const isFolder = await files.isFolder(path);
  if (!isFolder) {
    const text = await files.readText(path);
    return [{ path: filePathSchema.parse(path.slice(root.length + 1)), text }];
  }
  const inside = await files.list(path);
  const each = await Promise.all(inside.map((one) => walked(files, root, one)));
  return each.flat();
};

/** `filesAt` from `<codeFolder>/<commit>/<path>` (answer 8): no folder for the commit, `commit-unknown`. */
export const folderFilesAt =
  (files: Files, codeFolder: FilePath): History["filesAt"] =>
  async (_cwd, commit, folder) => {
    const root = under(codeFolder, commit);
    const isKnown = await files.isFolder(root);
    if (!isKnown) return { is: "commit-unknown", commit };
    const path = under(root, folder);
    const isThere = await files.exists(path);
    if (!isThere) return { is: "answered", answer: [] };
    const found = await walked(files, root, path);
    return { is: "answered", answer: inByteOrderBy(found, (file) => file.path) };
  };
