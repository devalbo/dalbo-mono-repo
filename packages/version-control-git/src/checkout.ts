import { readFile, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import type { Inferred } from "dalbo-brands";
import { type Commit, commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { type Depths, programSaidSchema, programWordSchema } from "dalbo-version-control";

/**
 * The commit a checkout is at, read from its `.git` files with no git process run (slice-013a,
 * chosen 16): asked on every run, for what's kept of it, where a process would cost more than the
 * row's own write. A worktree's `.git` is a file naming its folder, and its branches are in the
 * folder `commondir` names, loose or packed.
 */

type Text = Inferred<typeof programSaidSchema>;
/** A ref as `HEAD` names it, or as git's other files do. */
type Ref = Inferred<typeof programWordSchema>;

const under = (...parts: readonly [FilePath, ...Parameters<typeof join>]): FilePath =>
  filePathSchema.parse(join(...parts));

/** A file's text, trimmed; null when it can't be read, a folder included. */
const textOf = async (path: FilePath): Promise<Text | null> => {
  try {
    const text = await readFile(path, "utf8");
    return programSaidSchema.parse(text.trim());
  } catch {
    return null;
  }
};

const isFolder = async (path: FilePath): Promise<boolean> => {
  try {
    const found = await stat(path);
    return found.isDirectory();
  } catch {
    return false;
  }
};

const NAMED = "gitdir: ";
/** The git folder of the checkout at or above `folder`; null in none. */
const gitFolderOf = async (folder: FilePath): Promise<FilePath | null> => {
  const dotGit = under(folder, ".git");
  const named = await textOf(dotGit);
  if (named?.startsWith(NAMED) === true) {
    return filePathSchema.parse(resolve(folder, named.slice(NAMED.length)));
  }
  const isItself = await isFolder(dotGit);
  if (isItself) return dotGit;
  const up = filePathSchema.parse(dirname(folder));
  return up === folder ? null : gitFolderOf(up);
};

/** What `ref` names: its own file, the shared folder's, or its line in `packed-refs`. */
const refIn = async (gitFolder: FilePath, ref: Ref) => {
  const common = await textOf(under(gitFolder, "commondir"));
  const shared = common === null ? gitFolder : filePathSchema.parse(resolve(gitFolder, common));
  const own = await textOf(under(gitFolder, ref));
  if (own !== null) return own;
  const loose = await textOf(under(shared, ref));
  if (loose !== null) return loose;
  const packed = await textOf(under(shared, "packed-refs"));
  const line = packed?.split("\n").find((each) => each.endsWith(` ${ref}`));
  return line?.split(" ")[0];
};

const POINTS = "ref: ";
/** The commit the checkout holding `folder` is at; null in no checkout, or one not read. */
export const commitByFiles: Depths["atByFiles"] = async (folder): Promise<Commit | null> => {
  const gitFolder = await gitFolderOf(folder);
  if (gitFolder === null) return null;
  const head = await textOf(under(gitFolder, "HEAD"));
  if (head === null) return null;
  if (!head.startsWith(POINTS)) return commitSchema.safeParse(head).data ?? null;
  const pointed = await refIn(gitFolder, programWordSchema.parse(head.slice(POINTS.length)));
  return commitSchema.safeParse(pointed).data ?? null;
};
