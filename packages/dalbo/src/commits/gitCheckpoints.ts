import {
  type ProcessOutput,
  type Processes,
  type ToolArg,
  toolArgSchema,
  type ToolInput,
  toolInputSchema,
  toolSchema,
} from "../adapters/ports.ts";
import { type FilePath } from "../facts/basics/paths.ts";
import { commitSchema, measureValueSchema } from "../facts/kinds/brands.ts";
import {
  type CheckpointPath,
  type Committing,
  type GitCheckpoints,
  gitWordsSchema,
  type MayStage,
  type StagedTree,
  stagedTreeSchema,
  type Staging,
} from "./checkpoint.contract.ts";
import { changedAmong, type GitStatus, pickedOf, statusOf } from "./gitStatus.ts";

/**
 * git for a checkpoint (slice-033b; its contract's table of commands): each run from the records' top, a name always
 * given as itself, never a pattern. git busy is told by `index.lock` in its words, whatever their language.
 */

const GIT = toolSchema.parse("git");

/** A git at the records' top. */
type Git = (args: readonly string[], input?: ToolInput) => Promise<ProcessOutput>;

const gitAt =
  ({ run }: Pick<Processes, "run">, top: FilePath): Git =>
  (args, input) =>
    run(
      GIT,
      args.map((arg): ToolArg => toolArgSchema.parse(arg)),
      top,
      input ?? null,
    );

/** Another git holds the index. */
const isBusy = ({ code, stderr }: ProcessOutput): boolean =>
  code !== 0 && stderr.includes("index.lock");

/** What git printed; a failure nothing here expects is thrown, in git's words. */
const printedBy = (what: string, { code, stdout, stderr }: ProcessOutput) => {
  if (code !== 0) throw new Error(`git ${what} failed (exit ${String(code)}): ${stderr.trim()}`);
  return stdout;
};

const STATUS = [
  "--no-optional-locks",
  "status",
  "--porcelain=v2",
  "--branch",
  "-z",
  "--no-renames",
  "--untracked-files=all",
];

const statusAt = async (git: Git): Promise<GitStatus> =>
  statusOf(printedBy("status", await git(STATUS)));

/** `MERGE_HEAD` there, exit 0; not, exit 1. */
const mergingAt = async (git: Git): Promise<boolean> => {
  const found = await git(["rev-parse", "--quiet", "--verify", "MERGE_HEAD"]);
  if (found.code !== 1) printedBy("rev-parse", found);
  return found.code === 0;
};

/** The tree of what's staged, or null with another git holding the index. */
const treeAt = async (git: Git): Promise<StagedTree | null> => {
  const written = await git(["write-tree"]);
  return isBusy(written) ? null : stagedTreeSchema.parse(printedBy("write-tree", written).trim());
};

const unstagedAt = async (git: Git): Promise<"unstaged" | "busy"> => {
  const reset = await git(["reset", "--quiet"]);
  if (isBusy(reset)) return "busy";
  printedBy("reset", reset);
  return "unstaged";
};

const stagedAt = async (
  git: Git,
  paths: readonly CheckpointPath[],
  may: MayStage,
): Promise<Staging> => {
  const picked = pickedOf((await statusAt(git)).changed, paths, may);
  if (picked.length === 0) return { is: "nothing" };
  const added = await git(
    ["--literal-pathspecs", "add", "--pathspec-from-file=-", "--pathspec-file-nul"],
    toolInputSchema.parse(picked.map((name) => `${name}\0`).join("")),
  );
  if (isBusy(added)) return { is: "busy", stillStaged: false };
  printedBy("add", added);
  const tree = await treeAt(git);
  return tree === null
    ? { is: "busy", stillStaged: (await unstagedAt(git)) === "busy" }
    : { is: "staged", tree, files: measureValueSchema.parse(picked.length) };
};

const committedAt = async (git: Git, subject: string, tree: StagedTree): Promise<Committing> => {
  const now = await treeAt(git);
  if (now === null) return { is: "busy" };
  if (now !== tree) return { is: "changed" };
  const made = await git(["commit", "--quiet", `--message=${subject}`]);
  if (isBusy(made)) return { is: "busy" };
  if (made.code !== 0) {
    const words = made.stderr.trim() === "" ? made.stdout : made.stderr;
    return { is: "refused", words: gitWordsSchema.parse(words.trimEnd()) };
  }
  const head = printedBy("rev-parse", await git(["rev-parse", "HEAD"]));
  return { is: "committed", commit: commitSchema.parse(head.trim()) };
};

export const gitCheckpoints: GitCheckpoints = (processes) => ({
  state: async (top) => {
    const git = gitAt(processes, top);
    const { branch, staged } = await statusAt(git);
    return { branch, merging: await mergingAt(git), staged: [...staged] };
  },
  changed: async (top, paths) =>
    changedAmong((await statusAt(gitAt(processes, top))).changed, paths),
  stage: (top, paths, may) => stagedAt(gitAt(processes, top), paths, may),
  commit: (top, subject, tree) => committedAt(gitAt(processes, top), subject, tree),
  unstage: (top) => unstagedAt(gitAt(processes, top)),
});
