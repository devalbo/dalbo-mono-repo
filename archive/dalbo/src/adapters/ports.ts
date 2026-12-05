import type { FactStore } from "../facts/store.ts";

/**
 * Everything dalbo touches outside itself, passed in as context so commands and checks run in unit
 * tests with fakes (COMMAND_LAYER.md, "Environment-agnostic logic").
 */

export interface ProcessOutput {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

export interface Processes {
  /** Runs to completion and hands back what it printed. */
  readonly run: (command: string, args: readonly string[], cwd: string) => Promise<ProcessOutput>;
  /** Runs with its output going straight to the terminal, for long runs; resolves to its exit code. */
  readonly stream: (command: string, args: readonly string[], cwd: string) => Promise<number>;
  /** True while a process with this id is running on this machine. */
  readonly isAlive: (pid: number) => boolean;
}

export interface Files {
  readonly readText: (path: string) => Promise<string>;
  /** Writes the file, creating its folders. */
  readonly writeText: (path: string, text: string) => Promise<void>;
  /** Appends to the file, creating it and its folders. */
  readonly appendText: (path: string, text: string) => Promise<void>;
  readonly exists: (path: string) => Promise<boolean>;
  /** Removes the file; a file that isn't there is fine. */
  readonly remove: (path: string) => Promise<void>;
  /** Makes `path` a symbolic link to `target` (relative to `path`'s folder), creating its folders. */
  readonly link: (target: string, path: string) => Promise<void>;
}

/** A merge's one try at main: refused, or built as a tree in git's object store. */
export type MergeTreeResult =
  | { readonly clean: true; readonly tree: string }
  | { readonly clean: false; readonly conflicts: readonly string[] };

/** What `dalbo candidate` and `dalbo land` ask of git. Revisions are anything rev-parse reads. */
export interface MergeGit {
  /** The commit a revision names, or undefined when it names none. */
  readonly resolve: (cwd: string, rev: string) => Promise<string | undefined>;
  /** The branch the folder has out, or undefined when its HEAD is detached. */
  readonly currentBranch: (cwd: string) => Promise<string | undefined>;
  /** True when the folder has no changes, untracked files included. */
  readonly isClean: (cwd: string) => Promise<boolean>;
  /** The repo's shared git folder, or undefined when the folder isn't in a repo. */
  readonly commonDir: (cwd: string) => Promise<string | undefined>;
  /** Each commit's full message on `tip` that `base` lacks. */
  readonly messages: (cwd: string, base: string, tip: string) => Promise<readonly string[]>;
  readonly parents: (cwd: string, rev: string) => Promise<readonly string[]>;
  readonly subject: (cwd: string, rev: string) => Promise<string>;
  /** Merges `theirs` into `ours` in the object store, touching no folder (`merge-tree`). */
  readonly mergeTree: (cwd: string, ours: string, theirs: string) => Promise<MergeTreeResult>;
  readonly commitTree: (
    cwd: string,
    tree: string,
    parents: readonly string[],
    message: string,
  ) => Promise<string>;
  readonly updateRef: (cwd: string, ref: string, commit: string) => Promise<void>;
  readonly deleteRef: (cwd: string, ref: string) => Promise<void>;
  /** Makes `folder` a new worktree, detached at `commit`. */
  readonly addWorktree: (cwd: string, folder: string, commit: string) => Promise<void>;
  readonly checkoutDetached: (cwd: string, commit: string) => Promise<void>;
  /** Commits one file as it is in the folder, on top of its HEAD; hands back the new commit. */
  readonly commitPath: (cwd: string, path: string, message: string) => Promise<string>;
  /** Moves the folder's branch to `rev`, only if that's a fast-forward. */
  readonly fastForward: (cwd: string, rev: string) => Promise<void>;
}

/** A file a branch changed: its path, and lines added and removed (null for a binary file). */
export interface ChangedFile {
  readonly path: string;
  readonly added: number | null;
  readonly removed: number | null;
}

export interface Git extends MergeGit {
  /** The repo's first commit: the same in every clone and worktree, so it names the repo. */
  readonly rootCommit: (cwd: string) => Promise<string>;
  readonly head: (cwd: string) => Promise<string>;
  /**
   * Each file changed between `base` and `head` (`git diff --numstat base...head`): its path, and
   * the lines added and removed (null for a binary file). Reads only.
   */
  readonly changedFiles: (
    cwd: string,
    base: string,
    head: string,
  ) => Promise<readonly ChangedFile[]>;
  /** The last commit that changed `path`, at HEAD; undefined if none did. Reads only. */
  readonly lastCommitOf: (cwd: string, path: string) => Promise<string | undefined>;
  readonly topLevel: (cwd: string) => Promise<string>;
  /** True in a linked worktree (an agent's), false in the main checkout. */
  readonly isLinkedWorktree: (cwd: string) => Promise<boolean>;
  /** `core.hooksPath`, or undefined when it isn't set. */
  readonly hooksPath: (cwd: string) => Promise<string | undefined>;
  readonly setHooksPath: (cwd: string, path: string) => Promise<void>;
}

/** Which store to open, and as whom: Evolu needs an author, SQLite may have one. */
export type StoreChoice =
  | { readonly kind: "sqlite"; readonly author: string | null }
  | { readonly kind: "evolu"; readonly author: string; readonly relay: string | undefined };

/** dalbo's facts (src/facts): the stores, and the relay their Evolu authors sync through. */
export interface Facts {
  /** Opens the chosen store, kept under `dir`. */
  readonly open: (dir: string, choice: StoreChoice) => Promise<FactStore>;
  /** Serves the relay, keeping it under `dir`, and tells `started` its URL; resolves once stopped. */
  readonly serveRelay: (dir: string, port: number, started: (url: string) => void) => Promise<void>;
}

export interface Environment {
  readonly ci: boolean;
  readonly home: string;
  readonly machine: string;
  /** This process's id, so a run that never finished can be told apart from one still going. */
  readonly pid: number;
  /** Overrides where the history lives (tests, or a shared folder). */
  readonly historyDir: string | undefined;
  /** Overrides where the fact stores live (tests, or a shared folder). */
  readonly storeDir: string | undefined;
  /**
   * `TEST_DALBO_STORE_DIR`: the store folder itself, for tests of the real binary. Set, dalbo uses it
   * as it is and never asks git for the repo's first commit; never set it outside a test.
   */
  readonly testStoreDir: string | undefined;
}

export interface Context {
  readonly processes: Processes;
  readonly files: Files;
  readonly git: Git;
  readonly facts: Facts;
  /** The wall clock, in milliseconds since 1970: for durations, and for the times dalbo writes. */
  readonly now: () => number;
  /** Waits this long: between looks at the store, while `dalbo comms wait` waits for a message. */
  readonly sleep: (ms: number) => Promise<void>;
  readonly env: Environment;
  /** Where dalbo's own messages go (the terminal, or a test's buffer). */
  readonly print: (text: string) => void;
}
