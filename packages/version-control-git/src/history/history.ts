import { commitSchema, type FilePath, repoIdSchema } from "dalbo-facts";
import {
  type Answer,
  type History,
  type RepoIdentity,
  systemNameSchema,
} from "dalbo-version-control";
import { answered, onward, readAs } from "#src/answering.ts";
import {
  answerOf,
  type Asked,
  asCommitted,
  failedAs,
  headOf,
  type Printed,
  type Runner,
} from "#src/runner.ts";
import { commitAt, commitSaid, headCommit } from "./commitAt.ts";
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
const identityIn = (roots: Printed): RepoIdentity => {
  const first = roots.slice(roots.lastIndexOf("\n") + 1);
  if (first === "") {
    // can't happen: every commit's history begins somewhere, and with no commit git has failed
    throw new Error("git: the repo has no root commit");
  }
  return { system: SYSTEM, own: repoIdSchema.parse(first.slice(0, ID_LETTERS)) };
};
const whichRepo =
  ({ git }: Runner): History["whichRepo"] =>
  async (cwd) => {
    const roots = await git(cwd, "rev-list", "--max-parents=0", "HEAD");
    return readAs(roots, identityIn);
  };

/** What was asked of a branch has failed: there's none of it where there's no such branch, and git's own failure where there is. */
const noneOrFailed = async (
  { args, result }: Asked,
  asksHead: ReturnType<typeof headCommit>,
): Promise<Answer<boolean>> => {
  const head = await asksHead;
  return onward(head, (there) => (there === null ? answered(false) : failedAs(args, result)));
};

/** Whether `branch` has been at a commit, by its own line. One question where it's there, and a second only where git failed. */
const beenAt =
  (runner: Runner): History["beenAt"] =>
  async (cwd, branch, commit) => {
    const asked = ["rev-list", "--first-parent", headOf(branch)];
    const line = await runner.run(cwd, null, asked);
    if (line.is === "failed") return line;
    const { code, stdout } = line.answer.result;
    if (code === 0) return answered(stdout.split("\n").some((each) => each === commit));
    return noneOrFailed(line.answer, headCommit(runner, cwd, branch));
  };

const has =
  (runner: Runner): History["has"] =>
  async (cwd, branch, path) => {
    const asked = ["ls-tree", "-z", "--full-tree", headOf(branch), "--", path];
    const listed = await runner.run(cwd, null, asked);
    if (listed.is === "failed") return listed;
    const { code, stdout } = listed.answer.result;
    if (code === 0) return answered(filesListed(stdout).includes(path));
    return noneOrFailed(listed.answer, headCommit(runner, cwd, branch));
  };

/** **`from` goes first:** git answers for its first against a merge of the rest. */
const leftAt =
  (runner: Runner): History["leftAt"] =>
  async (cwd, from) => {
    const merging = await commitAt(runner, cwd, "MERGE_HEAD");
    if (merging.is === "failed") return merging;
    const alsoMerged = merging.answer === null ? [] : [merging.answer];
    const asked = await runner.run(cwd, null, ["merge-base", from, "HEAD", ...alsoMerged]);
    return readAs(onward(asked, answerOf), commitSaid);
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
      return readAs(isShallow, (said) => said === "false");
    },
    headOf: (cwd, branch) => headCommit(runner, cwd, branch),
    sharedHeadOf: (cwd, branch) => commitAt(runner, cwd, `${SHARED}${branch}`),
    beenAt: beenAt(committed),
    partedFrom: async (cwd, branch) => {
      const parted = await committed.git(cwd, "merge-base", headOf(branch), "HEAD");
      return readAs(parted, (commit) => commitSchema.parse(commit));
    },
    leftAt: leftAt(committed),
    said: saidBetween(committed),
    steps: stepsSince(committed),
    has: has(committed),
    textsAt: textsAt(committed),
    filesAt: filesAt(committed),
  };
};
