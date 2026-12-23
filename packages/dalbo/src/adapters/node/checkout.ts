import { readFile, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { type Commit, commitSchema } from "../../facts/sliceSchema.ts";
import type { FilePath } from "../../facts/basics/paths.ts";

/**
 * The commit a checkout is at, read from its `.git` files with no git process run (slice-013a,
 * chosen 16): asked on every run, for what's kept of it, where a process would cost more than the
 * row's own write. A worktree's `.git` is a file naming its folder, and its branches are in the
 * folder `commondir` names, loose or packed.
 */

/** A file's text, trimmed; null when it can't be read, a folder included. */
const textOf = (path: string): Promise<string | null> =>
  readFile(path, "utf8").then(
    (text) => text.trim(),
    () => null,
  );

const isFolder = (path: string): Promise<boolean> =>
  stat(path).then(
    (found) => found.isDirectory(),
    () => false,
  );

/** The git folder of the checkout at or above `folder`; null in none. */
const gitFolderOf = async (folder: string): Promise<string | null> => {
  const dotGit = join(folder, ".git");
  const named = await textOf(dotGit);
  if (named?.startsWith("gitdir: ") === true)
    return resolve(folder, named.slice("gitdir: ".length));
  if (await isFolder(dotGit)) return dotGit;
  const up = dirname(folder);
  return up === folder ? null : gitFolderOf(up);
};

/** What `ref` names: its own file, the shared folder's, or its line in `packed-refs`. */
const refIn = async (gitFolder: string, ref: string): Promise<string | null> => {
  const common = await textOf(join(gitFolder, "commondir"));
  const shared = common === null ? gitFolder : resolve(gitFolder, common);
  const loose = (await textOf(join(gitFolder, ref))) ?? (await textOf(join(shared, ref)));
  if (loose !== null) return loose;
  const packed = (await textOf(join(shared, "packed-refs"))) ?? "";
  const line = packed.split("\n").find((each) => each.endsWith(` ${ref}`));
  return line?.split(" ")[0] ?? null;
};

/** The commit the checkout holding `folder` is at; null in no checkout, or one not read. */
export const checkoutCommit = async (folder: FilePath): Promise<Commit | null> => {
  const gitFolder = await gitFolderOf(folder);
  const head = gitFolder === null ? null : await textOf(join(gitFolder, "HEAD"));
  if (gitFolder === null || head === null) return null;
  const hash = head.startsWith("ref: ") ? await refIn(gitFolder, head.slice("ref: ".length)) : head;
  const commit = commitSchema.safeParse(hash);
  return commit.success ? commit.data : null;
};
