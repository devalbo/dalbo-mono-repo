import { commitSchema, type FilePath, measureValueSchema } from "dalbo-facts";
import {
  type Answer,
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
import { answered, onward, readAs } from "#src/answering.ts";
import { type Asked, type Printed, printedBy, type Runner } from "#src/runner.ts";
import { changedAmong, type GitStatus, pickedOf, statusOf } from "./status.ts";

/**
 * git for a checkpoint (slice-033b; its contract's table of commands): each run from the records' top, a name always
 * given as itself, never a pattern. git busy is told by `index.lock` in its words, whatever their language.
 */

/** A git at the records' top. */
type Git = (raw: Parameters<Runner["run"]>[2], input?: Printed) => Promise<Answer<Asked>>;

const gitAt =
  ({ run }: Runner, top: FilePath): Git =>
  (raw, input) =>
    run(top, input ?? null, raw);

/** Another git holds the index. */
const isBusy = ({ result: { code, stderr } }: Asked): boolean =>
  code !== 0 && stderr.includes("index.lock");

/** What git printed; a failure nothing here expects is given back, in git's words, by its command's name alone. */
const printedOf = ({ args, result }: Asked): Answer<Printed> =>
  printedBy({ args: args.filter((arg) => !arg.startsWith("-")).slice(0, 1), result });

const STATUS = [
  "--no-optional-locks",
  "status",
  "--porcelain=v2",
  "--branch",
  "-z",
  "--no-renames",
  "--untracked-files=all",
  "--ignore-submodules=none",
];

const statusAt = async (git: Git): Promise<Answer<GitStatus>> => {
  const asked = await git(STATUS);
  return readAs(onward(asked, printedOf), statusOf);
};

/** `MERGE_HEAD` there, exit 0; not, exit 1. */
const mergingAt = async (git: Git): Promise<Answer<boolean>> => {
  const found = await git(["rev-parse", "--quiet", "--verify", "MERGE_HEAD"]);
  return onward(found, (asked) =>
    asked.result.code === 1 ? answered(false) : readAs(printedOf(asked), () => true),
  );
};

/** The tree of what's staged, or null with another git holding the index. */
const treeAt = async (git: Git): Promise<Answer<StagedTree | null>> => {
  const written = await git(["write-tree"]);
  return onward(written, (asked) =>
    isBusy(asked)
      ? answered(null)
      : readAs(printedOf(asked), (tree) => stagedTreeSchema.parse(tree.trim())),
  );
};

const unstagedAt = async (git: Git): Promise<Answer<Unstaging>> => {
  const reset = await git(["reset", "--quiet"]);
  return onward(reset, (asked) =>
    isBusy(asked) ? answered("busy") : readAs(printedOf(asked), () => "unstaged"),
  );
};

/** What's staged now; with the index held by another git, taken back out. */
const stagedNow = async (git: Git, picked: readonly ChangedFile[]): Promise<Answer<Staging>> => {
  const tree = await treeAt(git);
  if (tree.is === "failed") return tree;
  if (tree.answer !== null) {
    const files = measureValueSchema.parse(picked.length);
    return answered({ is: "staged", tree: tree.answer, files });
  }
  const left = await unstagedAt(git);
  return readAs(left, (how): Staging => ({ is: "busy", stillStaged: how === "busy" }));
};

const stagedAt = async (
  git: Git,
  paths: readonly CheckpointPath[],
  may: MayStage,
): Promise<Answer<Staging>> => {
  const status = await statusAt(git);
  if (status.is === "failed") return status;
  const picked = pickedOf(status.answer.changed, paths, may);
  if (picked.length === 0) return answered({ is: "nothing" });
  const added = await git(
    ["--literal-pathspecs", "add", "--pathspec-from-file=-", "--pathspec-file-nul"],
    programSaidSchema.parse(picked.map((name) => `${name}\0`).join("")),
  );
  if (added.is === "failed") return added;
  if (isBusy(added.answer)) return answered({ is: "busy", stillStaged: false });
  const done = printedOf(added.answer);
  return done.is === "failed" ? done : stagedNow(git, picked);
};

/** Why git made no commit; null where it made one. */
const unmadeBy = (made: Asked): Committing | null => {
  if (isBusy(made)) return { is: "busy" };
  const { code, stderr, stdout } = made.result;
  if (code === 0) return null;
  const words = stderr.trim() === "" ? stdout : stderr;
  return { is: "refused", words: systemWordsSchema.parse(words.trimEnd()) };
};
const committedNow = async (git: Git): Promise<Answer<Committing>> => {
  const head = await git(["rev-parse", "HEAD"]);
  return readAs(onward(head, printedOf), (said): Committing => ({
    is: "committed",
    commit: commitSchema.parse(said.trim()),
  }));
};
const committedAt = async (
  git: Git,
  subject: CheckpointSubject,
  tree: StagedTree,
): Promise<Answer<Committing>> => {
  const now = await treeAt(git);
  if (now.is === "failed") return now;
  if (now.answer === null) return answered({ is: "busy" });
  if (now.answer !== tree) return answered({ is: "changed" });
  const made = await git(["commit", "--quiet", `--message=${subject}`]);
  if (made.is === "failed") return made;
  const unmade = unmadeBy(made.answer);
  return unmade === null ? committedNow(git) : answered(unmade);
};

export const gitCheckpoints = (runner: Runner): Checkpoints => ({
  state: async (top) => {
    const git = gitAt(runner, top);
    const status = await statusAt(git);
    if (status.is === "failed") return status;
    const { branch, staged } = status.answer;
    const merging = await mergingAt(git);
    return readAs(merging, (isMerging) => ({ branch, merging: isMerging, staged: [...staged] }));
  },
  changed: async (top, paths) => {
    const status = await statusAt(gitAt(runner, top));
    return readAs(status, ({ changed }) => changedAmong(changed, paths));
  },
  stage: (top, paths, may) => stagedAt(gitAt(runner, top), paths, may),
  commit: (top, subject, tree) => committedAt(gitAt(runner, top), subject, tree),
  unstage: (top) => unstagedAt(gitAt(runner, top)),
});
