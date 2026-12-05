import type { MergeGit } from "../../src/adapters/ports.ts";

/** A repo held in memory: commits, refs and worktrees, enough to act like git for merges. */
export interface FakeCommit {
  readonly parents: readonly string[];
  readonly message: string;
  readonly tree: string;
}

export interface FakeWorktree {
  branch: string | undefined;
  head: string;
  clean: boolean;
}

export interface FakeRepo {
  readonly commonDir: string;
  readonly refs: Map<string, string>;
  readonly commits: Map<string, FakeCommit>;
  /** By folder. `/repo` is main's folder, with main out. */
  readonly worktrees: Map<string, FakeWorktree>;
  /** A branch tip → the files merging it conflicts on. */
  readonly conflicts: Map<string, readonly string[]>;
  /** Every change made, in order, e.g. `update-ref refs/merge/candidate c4`. */
  readonly writes: string[];
}

/** main at `m0`; branch `feature` at `f1`, one one-line commit on top of it. */
export const fakeRepo = (): FakeRepo => ({
  commonDir: "/repo/.git",
  refs: new Map([
    ["main", "m0"],
    ["feature", "f1"],
  ]),
  commits: new Map([
    ["m0", { parents: [], message: "start", tree: "t0" }],
    ["f1", { parents: ["m0"], message: "add a feature", tree: "t1" }],
  ]),
  worktrees: new Map([["/repo", { branch: "main", head: "m0", clean: true }]]),
  conflicts: new Map(),
  writes: [],
});

/** Adds a commit on `parent` and points `branch` at it. */
export const commitOn = (repo: FakeRepo, branch: string, id: string, message: string): void => {
  const parent = repo.refs.get(branch);
  repo.commits.set(id, { parents: parent === undefined ? [] : [parent], message, tree: `t-${id}` });
  repo.refs.set(branch, id);
};

const commitOf = (repo: FakeRepo, rev: string): FakeCommit => {
  const commit = repo.commits.get(repo.refs.get(rev) ?? rev);
  if (commit === undefined) {
    throw new Error(`fake git: no commit ${rev}`);
  }
  return commit;
};

const ancestors = (repo: FakeRepo, sha: string): Set<string> => {
  const seen = new Set<string>();
  const queue = [sha];
  for (let next = queue.pop(); next !== undefined; next = queue.pop()) {
    if (!seen.has(next)) {
      seen.add(next);
      queue.push(...commitOf(repo, next).parents);
    }
  }
  return seen;
};

const worktreeAt = (repo: FakeRepo, cwd: string): FakeWorktree => {
  const worktree = repo.worktrees.get(cwd);
  if (worktree === undefined) {
    throw new Error(`fake git: ${cwd} is not a worktree`);
  }
  return worktree;
};

const newCommit = (repo: FakeRepo, commit: FakeCommit): string => {
  const sha = `c${String(repo.commits.size)}`;
  repo.commits.set(sha, commit);
  return sha;
};

const reads = (repo: FakeRepo): Omit<MergeGit, WriteKey> => ({
  resolve: (_cwd, rev) =>
    Promise.resolve(repo.refs.get(rev) ?? (repo.commits.has(rev) ? rev : undefined)),
  currentBranch: (cwd) => Promise.resolve(worktreeAt(repo, cwd).branch),
  isClean: (cwd) => Promise.resolve(worktreeAt(repo, cwd).clean),
  commonDir: (cwd) => Promise.resolve(repo.worktrees.has(cwd) ? repo.commonDir : undefined),
  messages: (_cwd, base, tip) => {
    const old = ancestors(repo, base);
    const shas = [...ancestors(repo, tip)].filter((sha) => !old.has(sha));
    return Promise.resolve(shas.map((sha) => commitOf(repo, sha).message));
  },
  parents: (_cwd, rev) => Promise.resolve(commitOf(repo, rev).parents),
  subject: (_cwd, rev) => Promise.resolve(commitOf(repo, rev).message.split("\n")[0] ?? ""),
  mergeTree: (_cwd, ours, theirs) => {
    const conflicts = repo.conflicts.get(theirs);
    return Promise.resolve(
      conflicts === undefined
        ? { clean: true, tree: `${commitOf(repo, ours).tree}+${commitOf(repo, theirs).tree}` }
        : { clean: false, conflicts },
    );
  },
});

type WriteKey =
  | "commitTree"
  | "updateRef"
  | "deleteRef"
  | "addWorktree"
  | "checkoutDetached"
  | "commitPath"
  | "fastForward";

const writes = (repo: FakeRepo): Pick<MergeGit, WriteKey> => {
  const wrote = (entry: string): Promise<void> => {
    repo.writes.push(entry);
    return Promise.resolve();
  };
  return {
    commitTree: (_cwd, tree, parents, message) => {
      const sha = newCommit(repo, { parents, message, tree });
      repo.writes.push(`commit-tree ${sha} ${tree} ${parents.join(",")}`);
      return Promise.resolve(sha);
    },
    updateRef: (_cwd, ref, commit) => {
      repo.refs.set(ref, commit);
      return wrote(`update-ref ${ref} ${commit}`);
    },
    deleteRef: (_cwd, ref) => {
      repo.refs.delete(ref);
      return wrote(`delete-ref ${ref}`);
    },
    addWorktree: (_cwd, folder, commit) => {
      repo.worktrees.set(folder, { branch: undefined, head: commit, clean: true });
      return wrote(`worktree add ${folder} ${commit}`);
    },
    checkoutDetached: (cwd, commit) => {
      worktreeAt(repo, cwd).head = commit;
      return wrote(`checkout ${cwd} ${commit}`);
    },
    commitPath: (cwd, path, message) => {
      const worktree = worktreeAt(repo, cwd);
      const tree = `${commitOf(repo, worktree.head).tree}+${path}`;
      worktree.head = newCommit(repo, { parents: [worktree.head], message, tree });
      repo.writes.push(`commit ${cwd} ${path} ${worktree.head}`);
      return Promise.resolve(worktree.head);
    },
    fastForward: (cwd, rev) => {
      const worktree = worktreeAt(repo, cwd);
      const target = repo.refs.get(rev) ?? rev;
      if (worktree.branch === undefined || !ancestors(repo, target).has(worktree.head)) {
        throw new Error(`fake git: ${rev} is not a fast-forward of ${cwd}`);
      }
      repo.refs.set(worktree.branch, target);
      worktree.head = target;
      return wrote(`fast-forward ${worktree.branch} ${target}`);
    },
  };
};

/** The MergeGit half of a fake Git, over `repo`. */
export const mergeGitOver = (repo: FakeRepo): MergeGit => ({ ...reads(repo), ...writes(repo) });
