import { OWN_FOLDERS, type OwnFolder } from "#src/workspace/shipped/ownFolders.ts";
import type { ShownWords } from "dalbo-brands";
import { z } from "zod";
import {
  type BranchName,
  blobSchema,
  type Commit,
  commitSchema,
  type FilePath,
  filePathSchema,
} from "dalbo-facts";
import {
  type BranchStart,
  type Code,
  type Landed,
  type Paint,
  type Processes,
  toolInputSchema,
} from "#src/adapters/ports.ts";
import { gitFilesAt } from "#src/adapters/node/committedFiles.ts";
import { addedFrom } from "./added.ts";
import { printSteps } from "./printSteps.ts";
import { headOf, outputOf, type Runner, runnerOver } from "./runner.ts";
import { startLooks } from "./startLooks.ts";
import { stepsFor } from "./stepsFor.ts";

/**
 * `Code` resolved in git (slice-002's plan, Design §2): each intent, as git's commands. Reads run
 * git; the one write, a slice's branch and its first commit, is the maintainer's for now, so this
 * implementer prints the commands for it instead (Design §3; devalbo, 2026-12-06: "have me do the
 * git commits for now, and we can have dalbo take over as we progress"). Its steps are made in one
 * place, `stepsFor.ts`, whoever takes them (slice-044, Design 2).
 */

/** What the pattern's named group matched. */
const parentMatchSchema = z.strictObject({ parent: commitSchema });

/**
 * Whether `own` is all committed, asked by git's path from the repo's top, wherever it's run from. A path that isn't
 * there has no changes to say, so its package.json has to be one git tracks: a name put wrong is never released.
 */
const committedIn = async (runner: Runner, cwd: FilePath, own: OwnFolder): Promise<boolean> => {
  const manifest = `:(top)${own}/package.json`;
  const tracked = await runner.run(cwd, null, ["ls-files", "--error-unmatch", "--", manifest]);
  if (tracked.result.code !== 0) return false;
  return (await runner.git(cwd, "status", "--porcelain", "--", `:(top)${own}`)) === "";
};

/**
 * Whether dalbo at `folder` is released (slice-003a2c, Design 4; choice 7). Asked of dalbo's own
 * checkout, not the repo it's run on: its `package.json` not tracked there is a package installed,
 * in someone else's checkout or none, so released. Its commit on the first-parent line of `main`,
 * what landed, and nothing uncommitted in any of `OWN_FOLDERS`, a new file included (slice-031b). No `main`, not landed.
 */
const landedIn = async (runner: Runner, folder: FilePath): Promise<Landed> => {
  const tracked = await runner.run(folder, null, ["ls-files", "--error-unmatch", "package.json"]);
  if (tracked.result.code !== 0) return { is: "not-a-checkout" };
  const head = await runner.git(folder, "rev-parse", "HEAD");
  const main = await runner.run(folder, null, ["rev-list", "--first-parent", "main"]);
  if (main.result.code !== 0 || !main.result.stdout.split("\n").includes(head)) {
    return { is: "not-landed", why: "commit" };
  }
  const committed = await Promise.all(OWN_FOLDERS.map((own) => committedIn(runner, folder, own)));
  const changed = OWN_FOLDERS.find((_own, at) => committed[at] !== true);
  return changed === undefined
    ? { is: "landed" }
    : { is: "not-landed", why: "changes", folder: changed };
};

/** A branch's head, or null when it isn't there (`--quiet`: exit 1, nothing printed). */
const headCommit = async (
  { run }: Runner,
  cwd: FilePath,
  branch: BranchName,
): Promise<Commit | null> => {
  const { args, result } = await run(cwd, null, [
    "rev-parse",
    "--verify",
    "--quiet",
    `${headOf(branch)}^{commit}`,
  ]);
  return result.code === 1 && result.stdout.trim() === ""
    ? null
    : commitSchema.parse(outputOf(args, result));
};

/** A commit's first parent; a throw for a commit with none (a root, where no branch starts). */
const parentOf = async ({ git }: Runner, cwd: FilePath, commit: Commit): Promise<Commit> => {
  const line = await git(cwd, "rev-list", "--parents", "-n", "1", commit);
  const parent = /^\S+ (?<parent>\S+)/u.exec(line);
  if (parent === null) {
    throw new Error(`git: ${commit} has no parent, so no branch starts there`);
  }
  return parentMatchSchema.parse(parent.groups).parent;
};

/** What `branch` began with, against `onto`: its first commit of its own, by first parents. */
const sliceStartIn = async (
  runner: Runner,
  cwd: FilePath,
  branch: BranchName,
  onto: BranchName,
): Promise<BranchStart> => {
  if ((await headCommit(runner, cwd, branch)) === null) {
    return { kind: "missing" };
  }
  if ((await headCommit(runner, cwd, onto)) === null) {
    return { kind: "onto-missing" };
  }
  const { git } = runner;
  const own = await git(
    cwd,
    "rev-list",
    "--reverse",
    "--first-parent",
    headOf(branch),
    `^${headOf(onto)}`,
  );
  const first = /^\S+/u.exec(own);
  if (first === null) {
    return { kind: "empty" };
  }
  const commit = commitSchema.parse(first[0]);
  const parent = await parentOf(runner, cwd, commit);
  const added = await git(
    cwd,
    "diff-tree",
    "-r",
    "-z",
    "--no-abbrev",
    "--no-commit-id",
    "--diff-filter=A",
    parent,
    commit,
  );
  return { kind: "began", commit, parent, added: addedFrom(added) };
};

/** The repo's first root commit, the oldest: what names it. */
const rootCommitIn = async ({ git }: Runner, cwd: FilePath): Promise<Commit> => {
  const roots = (await git(cwd, "rev-list", "--max-parents=0", "HEAD")).split("\n");
  const first = roots.at(-1);
  if (first === undefined || first === "") {
    throw new Error("git: the repo has no root commit");
  }
  return commitSchema.parse(first);
};

/**
 * `Code` in git, through the git CLI, on whatever runs processes; its write printed for the
 * maintainer through `print`, styled as commands through `paint`.
 */
export const gitCodeByHand = (
  processes: Processes,
  print: (words: ShownWords) => void,
  paint: Paint,
): Omit<Code, "running"> => {
  const runner = runnerOver(processes);
  return {
    repoIdentity: (cwd) => rootCommitIn(runner, cwd),
    repoRoot: async (cwd) =>
      filePathSchema.parse(await runner.git(cwd, "rev-parse", "--show-toplevel")),
    head: async (cwd) => commitSchema.parse(await runner.git(cwd, "rev-parse", "HEAD")),
    whereWorkStarts: (cwd, onto) => headCommit(runner, cwd, onto),
    sliceStart: (cwd, branch, onto) => sliceStartIn(runner, cwd, branch, onto),
    holds: async (cwd, branch, path) =>
      (await runner.git(
        cwd,
        "ls-tree",
        "--full-tree",
        "--name-only",
        headOf(branch),
        "--",
        path,
      )) !== "",
    hashOf: async (cwd, text) => {
      const { args, result } = await runner.run(cwd, toolInputSchema.parse(text), [
        "hash-object",
        "--stdin",
      ]);
      return blobSchema.parse(outputOf(args, result));
    },
    startLooks: startLooks(runner),
    branchesAt: () => Promise.reject(new Error("branchesAt is slice-059's, not built yet")),
    startSlice: (cwd, asked, doSteps = printSteps(print, paint)) => doSteps(stepsFor(cwd, asked)),
    hasUncommitted: async (cwd) => (await runner.git(cwd, "status", "--porcelain")) !== "",
    landed: (folder) => landedIn(runner, folder),
    filesAt: gitFilesAt(processes),
  };
};
