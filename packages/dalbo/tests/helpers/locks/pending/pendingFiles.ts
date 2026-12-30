import { readdir, readFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";

/** What a workspace's pending file is named, whether or not it's there: beside the store a test gives. */
export const pendingNameOf = (workspace: FilePath): FilePath =>
  filePathSchema.parse(`${storeOf(workspace)}.pending.jsonl`);

interface PendingFile {
  readonly path: FilePath;
  readonly text: FileText;
}

/**
 * Every file a run waits in, the pending file and those beside it named from it (slice-033a: a line waits in a file
 * of its own), each with its text.
 */
export const pendingFilesOf = async (workspace: FilePath): Promise<readonly PendingFile[]> => {
  const pending = pendingNameOf(workspace);
  const everyName = await readdir(dirname(pending));
  const names = everyName.filter(
    (name) => name === basename(pending) || name.startsWith(`${basename(pending)}.`),
  );
  return Promise.all(
    names.toSorted().map(async (name) => {
      const path = filePathSchema.parse(join(dirname(pending), name));
      const contents = await readFile(path, "utf8");
      return { path, text: fileTextSchema.parse(contents) };
    }),
  );
};

/** The lines waiting, whichever file each is in. */
export const pendingTextOf = async (workspace: FilePath): Promise<FileText> => {
  const pendingFiles = await pendingFilesOf(workspace);
  return fileTextSchema.parse(pendingFiles.map(({ text }) => text).join(""));
};
