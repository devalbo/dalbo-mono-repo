import { join } from "node:path";
import { type Commit, commitSchema } from "../../facts/sliceSchema.ts";
import type { Files } from "../filesPort.ts";
import {
  type Code,
  type CommittedFile,
  type Processes,
  toolArgSchema,
  toolInputSchema,
  toolSchema,
} from "../ports.ts";
import { type FilePath, filePathSchema, fileTextSchema } from "../../facts/basics/paths.ts";

/**
 * `Code.filesAt` (slice-012f, answer 8): every file under a folder as it stands at a commit, nothing
 * checked out. In git, one `ls-tree` and one `cat-file --batch`; under `TEST_DALBO_STORE_DIR`, the
 * files under `<TEST_DALBO_STORE_DIR>.code/<commit>/`, so no scenario runs git. Paths are the repo's.
 */

/** A commit git doesn't have, or the scenarios' folder has no folder for: `COMMIT_UNKNOWN`. */
export class CommitUnknown extends Error {
  readonly commit: Commit;
  constructor(commit: Commit) {
    super(`no commit ${commit} here`);
    this.commit = commit;
  }
}

const GIT = toolSchema.parse("git");
const bytes = new TextEncoder();
const text = new TextDecoder();

/** A string as its UTF-8 bytes, a character each, so comparing them compares bytes. */
const bytesOf = (words: string): string => String.fromCodePoint(...bytes.encode(words));

/** Paths by their bytes, as git orders them (answer 13: orders by path are byte order). */
export const byteOrder = (a: string, b: string): number => {
  const [left, right] = [bytesOf(a), bytesOf(b)];
  if (left === right) return 0;
  return left < right ? -1 : 1;
};

const byPath = (a: CommittedFile, b: CommittedFile): number => byteOrder(a.path, b.path);

/**
 * `cat-file --batch`'s answer, a file each path asked: `<blob> blob <size>\n<size bytes>\n`. Cut by
 * bytes, not characters, since a message holds emoji; anything else is a throw.
 */
export const batchFiles = (paths: readonly FilePath[], stdout: string): CommittedFile[] => {
  const all = bytes.encode(stdout);
  let at = 0;
  return paths.map((path) => {
    const end = all.indexOf(10, at);
    const size = /^[0-9a-f]+ blob (?<size>\d+)$/u.exec(text.decode(all.slice(at, end)))?.groups
      ?.size;
    if (end < 0 || size === undefined) throw new Error(`git cat-file: no blob for ${path}`);
    const body = all.slice(end + 1, end + 1 + Number(size));
    at = end + 2 + Number(size);
    return { path, text: fileTextSchema.parse(text.decode(body)) };
  });
};

/** `filesAt` in git, through whatever runs processes; `COMMIT_UNKNOWN` for a commit git doesn't have. */
export const gitFilesAt =
  (processes: Processes): Code["filesAt"] =>
  async (cwd, commit, folder) => {
    const run = (input: string | null, ...raw: string[]) =>
      processes.run(
        GIT,
        raw.map((arg) => toolArgSchema.parse(arg)),
        cwd,
        input === null ? null : toolInputSchema.parse(input),
      );
    const known = await run(null, "rev-parse", "--verify", "--quiet", `${commit}^{commit}`);
    if (known.code !== 0) throw new CommitUnknown(commit);
    const listed = await run(null, "ls-tree", "-r", "-z", "--name-only", commit, "--", folder);
    if (listed.code !== 0) throw new Error(`git ls-tree failed: ${listed.stderr.trim()}`);
    const paths = listed.stdout
      .split("\0")
      .filter((path) => path !== "")
      .map((path) => filePathSchema.parse(path))
      .toSorted(byteOrder);
    if (paths.length === 0) return [];
    const asked = paths.map((path) => `${commit}:${path}\n`).join("");
    const batch = await run(asked, "cat-file", "--batch");
    if (batch.code !== 0) throw new Error(`git cat-file failed: ${batch.stderr.trim()}`);
    return batchFiles(paths, batch.stdout);
  };

/** Every file under `path`, a folder walked through `files`, each named from `root`. */
const walked = async (files: Files, root: string, path: string): Promise<CommittedFile[]> => {
  if (!(await files.isFolder(filePathSchema.parse(path)))) {
    const repoPath = filePathSchema.parse(path.slice(root.length + 1));
    return [{ path: repoPath, text: await files.readText(filePathSchema.parse(path)) }];
  }
  const inside = await files.list(filePathSchema.parse(path));
  return (await Promise.all(inside.map((each) => walked(files, root, each)))).flat();
};

/** `filesAt` from `<codeFolder>/<commit>/<path>` (answer 8): no folder for the commit, `COMMIT_UNKNOWN`. */
export const folderFilesAt =
  (files: Files, codeFolder: FilePath): Code["filesAt"] =>
  async (_cwd, commit, folder) => {
    const root = join(codeFolder, commitSchema.parse(commit));
    if (!(await files.isFolder(filePathSchema.parse(root)))) throw new CommitUnknown(commit);
    const under = join(root, folder);
    if (!(await files.exists(filePathSchema.parse(under)))) return [];
    return (await walked(files, root, under)).toSorted(byPath);
  };
