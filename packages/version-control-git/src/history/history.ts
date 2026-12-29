import { shownWords } from "dalbo-brands";
import { type Commit, commitSchema, type FilePath, repoIdSchema } from "dalbo-facts";
import {
  type History,
  type RepoIdentity,
  systemNameSchema,
  VersionControlFailedError,
} from "dalbo-version-control";
import { answerOf, asCommitted, headOf, outputOf, type Printed, type Runner } from "#src/runner.ts";
import { commitAt, headCommit } from "./commitAt.ts";
import { filesAt, filesListed, textsAt } from "./filesAt.ts";
import { saidBetween, stepsSince } from "./steps.ts";

/** What's committed, by git (slice-066). Reads alone, and each as it was committed, but for which repo it is. */

const SYSTEM = systemNameSchema.parse({ shown: "git" });
/** How much of the first commit's hash names a repo: its store's folder is named by it, and each row has it. */
const ID_LETTERS = 12;

/**
 * The repo's first root commit, the oldest, names it. **Asked as git has it now, a `git replace` with it:** where a repo is joined to an older
 * history that way, the first commit is the older one's, and its store is named by that (slice-066, Design 9).
 */
const whichRepo =
  ({ git }: Runner): History["whichRepo"] =>
  async (cwd): Promise<RepoIdentity> => {
    const roots = await git(cwd, "rev-list", "--max-parents=0", "HEAD");
    const first = roots.slice(roots.lastIndexOf("\n") + 1);
    if (first === "") {
      // fails loudly: a repo with no first commit has no name
      throw new VersionControlFailedError(shownWords("git: the repo has no root commit"));
    }
    return { system: SYSTEM, own: repoIdSchema.parse(first.slice(0, ID_LETTERS)) };
  };

/** Whether `branch` has been at a commit, by its own line. One question where it's there, and a second only where git failed. */
const beenAt =
  (runner: Runner): History["beenAt"] =>
  async (cwd, branch, commit) => {
    const asked = ["rev-list", "--first-parent", headOf(branch)];
    const { args, result } = await runner.run(cwd, null, asked);
    if (result.code === 0) return result.stdout.split("\n").some((line) => line === commit);
    const head = await headCommit(runner, cwd, branch);
    if (head !== null) outputOf(args, result);
    return false;
  };

const has =
  (runner: Runner): History["has"] =>
  async (cwd, branch, path) => {
    const asked = ["ls-tree", "-z", "--full-tree", headOf(branch), "--", path];
    const { args, result } = await runner.run(cwd, null, asked);
    if (result.code === 0) return filesListed(result.stdout).includes(path);
    const head = await headCommit(runner, cwd, branch);
    if (head !== null) outputOf(args, result);
    return false;
  };

const commitSaid = (said: Printed | null): Commit | null =>
  said === null ? null : commitSchema.parse(said);

/** **`from` goes first:** git answers for its first against a merge of the rest. */
const leftAt =
  (runner: Runner): History["leftAt"] =>
  async (cwd, from): Promise<Commit | null> => {
    const merging = await commitAt(runner, cwd, "MERGE_HEAD");
    const alsoMerged = merging === null ? [] : [merging];
    const { args, result } = await runner.run(cwd, null, [
      "merge-base",
      from,
      "HEAD",
      ...alsoMerged,
    ]);
    return commitSaid(answerOf(args, result));
  };

/** Where it's shared from: the one name we have for it. */
const SHARED = "refs/remotes/origin/";

export const gitHistory = (runner: Runner): History => {
  const committed = asCommitted(runner);
  const shallowIn = (cwd: FilePath) => runner.git(cwd, "rev-parse", "--is-shallow-repository");
  return {
    whichRepo: whichRepo(runner),
    isWhole: async (cwd) => {
      const isShallow = await shallowIn(cwd);
      return isShallow === "false";
    },
    headOf: (cwd, branch) => headCommit(runner, cwd, branch),
    sharedHeadOf: (cwd, branch) => commitAt(runner, cwd, `${SHARED}${branch}`),
    beenAt: beenAt(committed),
    partedFrom: async (cwd, branch) => {
      const parted = await committed.git(cwd, "merge-base", headOf(branch), "HEAD");
      return commitSchema.parse(parted);
    },
    leftAt: leftAt(committed),
    said: saidBetween(committed),
    steps: stepsSince(committed),
    has: has(committed),
    textsAt: textsAt(committed),
    filesAt: filesAt(committed),
  };
};
