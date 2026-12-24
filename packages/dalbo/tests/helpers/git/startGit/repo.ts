import {
  type BranchName,
  branchNameSchema,
  type Commit,
  commitSchema,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
} from "dalbo-facts";
import type { ProcessOutput, ToolArg } from "#src/adapters/ports.ts";
import { gitBlobOf } from "#tests/helpers/fakeCode.ts";
import { out } from "#tests/helpers/git/scriptedGit.ts";
import type { FilesHeld } from "#tests/helpers/sets/workspaceFiles.ts";

/** What the git in memory holds, and how its words are read. */

export type Tree = ReadonlyMap<FilePath, FileText>;

/** A folder the repo is checked out in. */
export interface Checkout {
  readonly folder: FilePath;
  head: Commit;
  branch: BranchName | null;
  /** Its lock's reason; null, not locked. */
  mark: ToolArg | null;
  staged: Tree;
}

interface Committed {
  readonly parent: Commit | null;
  readonly files: Tree;
}

export interface Repo {
  /** The fake's files, every folder's, by path. */
  readonly held: FilesHeld;
  /** The main checkout first. */
  readonly checkouts: Checkout[];
  readonly branches: Map<BranchName, Commit>;
  readonly commits: Map<Commit, Committed>;
}

export const HEADS = "refs/heads/";
export const fatal = (words: unknown): ProcessOutput => out("", 128, `fatal: ${String(words)}`);
/** Lines as git ends each with `-z`. */
export const nul = (lines: readonly unknown[]): ProcessOutput =>
  out(lines.map((line) => `${String(line)}\0`).join(""));

export const filesAt = ({ commits }: Repo, commit: Commit | null): Tree =>
  (commit === null ? undefined : commits.get(commit)?.files) ?? new Map();

/** A commit and those before it, by first parents, the newest first. */
export const lineOf = (repo: Repo, commit: Commit): readonly Commit[] => {
  const parent = repo.commits.get(commit)?.parent ?? null;
  return [commit, ...(parent === null ? [] : lineOf(repo, parent))];
};

/** The commit a word names, a branch's ref in full or a hash; null when there's none. */
export const commitOf = ({ branches, commits }: Repo, word: ToolArg | undefined): Commit | null => {
  const name = (word ?? "").replace("^{commit}", "");
  if (name.startsWith(HEADS)) {
    return branches.get(branchNameSchema.parse(name.slice(HEADS.length))) ?? null;
  }
  const commit = commitSchema.safeParse(name);
  return commit.success && commits.has(commit.data) ? commit.data : null;
};

/** A commit kept, by a hash of what it holds. */
export const kept = ({ commits }: Repo, { parent, files }: Committed): Commit => {
  const holds = JSON.stringify([parent, ...[...files].map(([name, text]) => [name, text])]);
  const commit = commitSchema.parse(gitBlobOf(fileTextSchema.parse(holds)));
  commits.set(commit, { parent, files });
  return commit;
};

export const inFolder = ({ folder }: Checkout, name: FilePath): FilePath =>
  filePathSchema.parse(`${folder}/${name}`);

/** A commit's files written into a folder. */
export const written = (repo: Repo, checkout: Checkout, commit: Commit): void => {
  for (const [name, text] of filesAt(repo, commit)) repo.held.set(inFolder(checkout, name), text);
};
