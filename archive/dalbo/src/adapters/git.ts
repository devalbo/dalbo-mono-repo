import type { Git, MergeGit, MergeTreeResult, ProcessOutput, Processes } from "./ports.ts";

const outputOf = (command: string, result: ProcessOutput): string => {
  if (result.code !== 0) {
    throw new Error(`${command} failed (exit ${String(result.code)}): ${result.stderr.trim()}`);
  }
  return result.stdout.trim();
};

type RunGit = (cwd: string, args: readonly string[]) => Promise<string>;
type TryGit = (cwd: string, args: readonly string[]) => Promise<ProcessOutput>;

/** `merge-tree --write-tree` exits 0 with the tree, 1 with the tree and each conflicted file. */
const mergeTreeOf = (result: ProcessOutput): MergeTreeResult => {
  const [tree = "", ...files] = result.stdout.trim().split("\n");
  if (result.code === 0) {
    return { clean: true, tree };
  }
  if (result.code === 1) {
    return { clean: false, conflicts: files.filter((file) => file !== "") };
  }
  throw new Error(`git merge-tree failed (exit ${String(result.code)}): ${result.stderr.trim()}`);
};

/** A `--numstat` count: a number, or null for a binary file's `-`. */
const count = (text: string): number | null => (text === "-" ? null : Number(text));

/** Asks of git what reads the repo: none of these change anything. */
const readers = (git: RunGit, tryGit: TryGit): Pick<MergeGit, ReadKey> => ({
  resolve: async (cwd, rev) => {
    const result = await tryGit(cwd, ["rev-parse", "--verify", "--quiet", `${rev}^{commit}`]);
    return result.code === 0 ? result.stdout.trim() : undefined;
  },
  currentBranch: async (cwd) => {
    const result = await tryGit(cwd, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
    return result.code === 0 ? result.stdout.trim() : undefined;
  },
  isClean: async (cwd) =>
    (await git(cwd, ["status", "--porcelain", "--untracked-files=all"])) === "",
  commonDir: async (cwd) => {
    const result = await tryGit(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"]);
    return result.code === 0 ? result.stdout.trim() : undefined;
  },
  messages: async (cwd, base, tip) =>
    (await git(cwd, ["log", "--format=%B%x00", `${base}..${tip}`]))
      .split("\0")
      .map((message) => message.trim())
      .filter((message) => message !== ""),
  parents: async (cwd, rev) =>
    (await git(cwd, ["rev-list", "--parents", "-n", "1", rev])).split(" ").slice(1),
  subject: (cwd, rev) => git(cwd, ["log", "-1", "--format=%s", rev]),
  mergeTree: async (cwd, ours, theirs) =>
    mergeTreeOf(
      await tryGit(cwd, [
        "merge-tree",
        "--write-tree",
        "--name-only",
        "--no-messages",
        ours,
        theirs,
      ]),
    ),
});

type ReadKey =
  | "resolve"
  | "currentBranch"
  | "isClean"
  | "commonDir"
  | "messages"
  | "parents"
  | "subject"
  | "mergeTree";

/** What writes objects, refs or folders. */
const writers = (git: RunGit): Omit<MergeGit, ReadKey> => ({
  commitTree: (cwd, tree, parents, message) =>
    git(cwd, ["commit-tree", tree, ...parents.flatMap((parent) => ["-p", parent]), "-m", message]),
  updateRef: async (cwd, ref, commit) => {
    await git(cwd, ["update-ref", ref, commit]);
  },
  deleteRef: async (cwd, ref) => {
    await git(cwd, ["update-ref", "-d", ref]);
  },
  addWorktree: async (cwd, folder, commit) => {
    await git(cwd, ["worktree", "add", "--detach", folder, commit]);
  },
  checkoutDetached: async (cwd, commit) => {
    await git(cwd, ["checkout", "--detach", "--quiet", commit]);
  },
  commitPath: async (cwd, path, message) => {
    await git(cwd, ["add", "--", path]);
    await git(cwd, ["commit", "--quiet", "-m", message, "--", path]);
    return git(cwd, ["rev-parse", "HEAD"]);
  },
  fastForward: async (cwd, rev) => {
    await git(cwd, ["merge", "--ff-only", "--quiet", rev]);
  },
});

/** Git, through the git CLI, on whatever runs processes. */
export const gitOver = (processes: Processes): Git => {
  const tryGit: TryGit = (cwd, args) => processes.run("git", args, cwd);
  const git: RunGit = async (cwd, args) =>
    outputOf(`git ${args.join(" ")}`, await tryGit(cwd, args));

  return {
    ...readers(git, tryGit),
    ...writers(git),
    rootCommit: async (cwd) => {
      const roots = (await git(cwd, ["rev-list", "--max-parents=0", "HEAD"])).split("\n");
      const first = roots.at(-1);
      if (first === undefined || first === "") {
        throw new Error("git: the repo has no root commit");
      }
      return first;
    },
    head: (cwd) => git(cwd, ["rev-parse", "--short", "HEAD"]),
    changedFiles: async (cwd, base, head) => {
      const out = await git(cwd, ["diff", "--numstat", `${base}...${head}`]);
      return out
        .split("\n")
        .filter((line) => line !== "")
        .map((line) => {
          const [added = "-", removed = "-", ...path] = line.split("\t");
          return { path: path.join("\t"), added: count(added), removed: count(removed) };
        });
    },
    lastCommitOf: async (cwd, path) => {
      const last = await git(cwd, ["log", "-1", "--format=%H", "--", path]);
      return last === "" ? undefined : last;
    },
    topLevel: (cwd) => git(cwd, ["rev-parse", "--show-toplevel"]),
    isLinkedWorktree: async (cwd) => {
      const gitDir = await git(cwd, ["rev-parse", "--absolute-git-dir"]);
      const commonDir = await git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"]);
      return gitDir !== commonDir;
    },
    hooksPath: async (cwd) => {
      const result = await tryGit(cwd, ["config", "--get", "core.hooksPath"]);
      return result.code === 0 ? result.stdout.trim() : undefined;
    },
    setHooksPath: async (cwd, path) => {
      await git(cwd, ["config", "core.hooksPath", path]);
    },
  };
};
