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
import type { ProcessOutput, ToolArg, toolArgSchema } from "#src/adapters/ports.ts";
import { gitBlobOf } from "#tests/helpers/fakeCode.ts";
import { out } from "#tests/helpers/git/scriptedGit.ts";
import type { z } from "zod";
import type { FilesHeld } from "#tests/helpers/sets/workspaceFiles.ts";

/** What the git in memory holds, and how its words are read. */

/** A word of a command, as a test writes it. */
export type Word = z.input<typeof toolArgSchema>;

export type Tree = ReadonlyMap<FilePath, FileText>;

/** A folder the repo is checked out in. */
export interface Checkout {
  readonly folder: FilePath;
  readonly head: Commit;
  readonly branch: BranchName | null;
  /** Its lock's reason; null, not locked. */
  readonly mark: ToolArg | null;
  readonly staged: Tree;
}

interface Committed {
  readonly parent: Commit | null;
  readonly files: Tree;
}

export interface Repo {
  /** The fake's files, every folder's, by path. */
  readonly held: FilesHeld;
  /** The main checkout first. */
  readonly checkouts: Map<FilePath, Checkout>;
  readonly branches: Map<BranchName, Commit>;
  readonly commits: Map<Commit, Committed>;
}

export const HEADS = "refs/heads/";
export const fatal = (words: Word): ProcessOutput => out("", 128, `fatal: ${words}`);
/** Lines as git ends each with `-z`. */
export const nul = (lines: readonly Word[]): ProcessOutput =>
  out(lines.map((line) => `${line}\0`).join(""), 0, "");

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

/** A folder as a command leaves it. */
export const left = ({ checkouts }: Repo, was: Checkout, now: Partial<Checkout>): void => {
  checkouts.set(was.folder, { ...was, ...now });
};

/** A commit's files written into a folder. */
export const written = (repo: Repo, checkout: Checkout, commit: Commit): void => {
  for (const [name, text] of filesAt(repo, commit)) repo.held.set(inFolder(checkout, name), text);
};
