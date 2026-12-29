import { commitSchema, type FilePath, measureValueSchema } from "dalbo-facts";
import {
  type ChangedFile,
  type CheckpointPath,
  type Checkpoints,
  type CheckpointSubject,
  type Committing,
  type MayStage,
  programSaidSchema,
  type StagedTree,
  stagedTreeSchema,
  type Staging,
  systemWordsSchema,
  type Unstaging,
} from "dalbo-version-control";
import { type Ended, failedAs, type Printed, type Runner, type Word } from "./runner.ts";
import { changedAmong, type GitStatus, pickedOf, statusOf } from "./status.ts";

/**
 * git for a checkpoint (slice-033b; its contract's table of commands): each run from the records' top, a name always
 * given as itself, never a pattern. git busy is told by `index.lock` in its words, whatever their language.
 */

/** A command's end, with what it was asked. */
interface Asked {
  readonly args: readonly Word[];
  readonly result: Ended;
}
/** A git at the records' top. */
type Git = (raw: Parameters<Runner["run"]>[2], input?: Printed) => Promise<Asked>;

const gitAt =
  ({ run }: Runner, top: FilePath): Git =>
  (raw, input) =>
    run(top, input ?? null, raw);

/** Another git holds the index. */
const isBusy = ({ result: { code, stderr } }: Asked): boolean =>
  code !== 0 && stderr.includes("index.lock");

/** What git printed; a failure nothing here expects is thrown, in git's words, by its command's name alone. */
const printedBy = ({ args, result }: Asked): Printed => {
  const name = args.filter((arg) => !arg.startsWith("-")).slice(0, 1);
  if (result.code !== 0) throw failedAs(name, result);
  return result.stdout;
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

const statusAt = async (git: Git): Promise<GitStatus> => {
  const asked = await git(STATUS);
  return statusOf(printedBy(asked));
};

/** `MERGE_HEAD` there, exit 0; not, exit 1. */
const mergingAt = async (git: Git): Promise<boolean> => {
  const found = await git(["rev-parse", "--quiet", "--verify", "MERGE_HEAD"]);
  if (found.result.code !== 1) printedBy(found);
  return found.result.code === 0;
};

/** The tree of what's staged, or null with another git holding the index. */
const treeAt = async (git: Git): Promise<StagedTree | null> => {
  const written = await git(["write-tree"]);
  return isBusy(written) ? null : stagedTreeSchema.parse(printedBy(written).trim());
};

const unstagedAt = async (git: Git): Promise<Unstaging> => {
  const reset = await git(["reset", "--quiet"]);
  if (isBusy(reset)) return "busy";
  printedBy(reset);
  return "unstaged";
};

/** What's staged now; with the index held by another git, taken back out. */
const stagedNow = async (git: Git, picked: readonly ChangedFile[]): Promise<Staging> => {
  const tree = await treeAt(git);
  if (tree !== null) return { is: "staged", tree, files: measureValueSchema.parse(picked.length) };
  const left = await unstagedAt(git);
  return { is: "busy", stillStaged: left === "busy" };
};

const stagedAt = async (
  git: Git,
  paths: readonly CheckpointPath[],
  may: MayStage,
): Promise<Staging> => {
  const { changed } = await statusAt(git);
  const picked = pickedOf(changed, paths, may);
  if (picked.length === 0) return { is: "nothing" };
  const added = await git(
    ["--literal-pathspecs", "add", "--pathspec-from-file=-", "--pathspec-file-nul"],
    programSaidSchema.parse(picked.map((name) => `${name}\0`).join("")),
  );
  if (isBusy(added)) return { is: "busy", stillStaged: false };
  printedBy(added);
  return stagedNow(git, picked);
};

const committedAt = async (
  git: Git,
  subject: CheckpointSubject,
  tree: StagedTree,
): Promise<Committing> => {
  const now = await treeAt(git);
  if (now === null) return { is: "busy" };
  if (now !== tree) return { is: "changed" };
  const made = await git(["commit", "--quiet", `--message=${subject}`]);
  if (isBusy(made)) return { is: "busy" };
  if (made.result.code !== 0) {
    const { stderr, stdout } = made.result;
    const words = stderr.trim() === "" ? stdout : stderr;
    return { is: "refused", words: systemWordsSchema.parse(words.trimEnd()) };
  }
  const head = await git(["rev-parse", "HEAD"]);
  return { is: "committed", commit: commitSchema.parse(printedBy(head).trim()) };
};

export const gitCheckpoints = (runner: Runner): Checkpoints => ({
  state: async (top) => {
    const git = gitAt(runner, top);
    const { branch, staged } = await statusAt(git);
    const merging = await mergingAt(git);
    return { branch, merging, staged: [...staged] };
  },
  changed: async (top, paths) => {
    const { changed } = await statusAt(gitAt(runner, top));
    return changedAmong(changed, paths);
  },
  stage: (top, paths, may) => stagedAt(gitAt(runner, top), paths, may),
  commit: (top, subject, tree) => committedAt(gitAt(runner, top), subject, tree),
  unstage: (top) => unstagedAt(gitAt(runner, top)),
});
