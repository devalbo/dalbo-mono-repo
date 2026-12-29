import { OWN_FOLDERS, type OwnFolder } from "#src/workspace/shipped/ownFolders.ts";
import type { ShownWords } from "dalbo-brands";
import { blobSchema, type Commit, commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { programSaidSchema } from "dalbo-version-control";
import {
  filesAt,
  gitBranches,
  gitCheckpoints,
  gitTriedMerges,
  headCommit,
  headOf,
  outputOf,
  type Runner,
  runnerOver,
  startLooks,
} from "dalbo-version-control-git";
import type { Code, Context, Landed, Paint, Processes } from "#src/adapters/ports.ts";
import { printSteps } from "#src/commands/starting/printSteps.ts";
import { startsPrograms } from "./startsPrograms.ts";

/**
 * `Code` resolved in git (slice-002's plan, Design §2): each intent, as git's commands. Reads run
 * git; the one write, a slice's branch and its first commit, is the maintainer's for now, so this
 * implementer prints the commands for it instead (Design §3; devalbo, 2026-12-06: "have me do the
 * git commits for now, and we can have dalbo take over as we progress"). What git
 * is asked is `dalbo-version-control-git`'s, but for the few still here (slice-066).
 */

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
  const runner = runnerOver(startsPrograms(processes));
  return {
    ...gitBranches(runner, printSteps(print, paint)),
    repoIdentity: (cwd) => rootCommitIn(runner, cwd),
    repoRoot: async (cwd) =>
      filePathSchema.parse(await runner.git(cwd, "rev-parse", "--show-toplevel")),
    head: async (cwd) => commitSchema.parse(await runner.git(cwd, "rev-parse", "HEAD")),
    whereWorkStarts: (cwd, onto) => headCommit(runner, cwd, onto),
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
      const { args, result } = await runner.run(cwd, programSaidSchema.parse(text), [
        "hash-object",
        "--stdin",
      ]);
      return blobSchema.parse(outputOf(args, result));
    },
    startLooks: startLooks(runner),
    hasUncommitted: async (cwd) => (await runner.git(cwd, "status", "--porcelain")) !== "",
    landed: (folder) => landedIn(runner, folder),
    filesAt: filesAt(runner),
  };
};

/** What a checkpoint and a try at a merge ask of git, on whatever runs processes. */
export const gitAsked = (
  processes: Pick<Processes, "run">,
): Pick<Context, "checkpoints" | "merges"> => {
  const runner = runnerOver(startsPrograms(processes));
  return { checkpoints: gitCheckpoints(runner), merges: gitTriedMerges(runner) };
};
