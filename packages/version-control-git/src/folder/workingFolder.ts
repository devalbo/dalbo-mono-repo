import { shownWords } from "dalbo-brands";
import { branchNameSchema, commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import type { Answer, OnBranch, WorkingFolder } from "dalbo-version-control";
import { allOf, answered, onward, readAs } from "#src/answering.ts";
import { commitAt } from "#src/history/commitAt.ts";
import { type Asked, outputOf, type Printed, type Runner } from "#src/runner.ts";
import { changedIn } from "./changed.ts";

/** The folder worked in, by git (slice-066). Reads alone. */

/**
 * git's words for a folder that's in no checkout: in no repo, or in a repo's own files. It ends 128 for every failure, so its words are all
 * there is to tell by. Whoever starts git asks it for English; any other words are a failure, which says them.
 */
const IN_NO_CHECKOUT =
  /^fatal: (?:not a git repository|this operation must be run in a work tree)/u;

/** What was printed, read; null in no checkout. */
const inCheckout = <Read>(asked: Asked, read: (said: Printed) => Read): Answer<Read | null> => {
  const { code, stderr } = asked.result;
  return code !== 0 && IN_NO_CHECKOUT.test(stderr) ? answered(null) : readAs(outputOf(asked), read);
};
const topOf =
  ({ run }: Runner): WorkingFolder["top"] =>
  async (cwd) => {
    const asked = await run(cwd, null, ["rev-parse", "--show-toplevel"]);
    return onward(asked, (ended) => inCheckout(ended, (top) => filePathSchema.parse(top)));
  };

const branchOf = (name: Printed): OnBranch | null => {
  if (name === "") return null;
  const { data: branch } = branchNameSchema.safeParse(name);
  return branch === undefined
    ? { is: "in-words", words: shownWords(name) }
    : { is: "named", branch };
};

/** Names as git ends each with `-z`, once each: one in conflict is listed for each side. */
const namesIn = async (
  { printed }: Runner,
  cwd: FilePath,
  words: Parameters<Runner["run"]>[2],
): Promise<Answer<readonly FilePath[]>> => {
  const listed = await printed(cwd, null, ["ls-files", "-z", ...words]);
  return readAs(listed, (names) =>
    [...new Set(names.split("\0"))]
      .filter((name) => name !== "")
      .map((name) => filePathSchema.parse(name)),
  );
};

/** What git keeps while something is stopped half way. */
const STOPPED = ["MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD"];

export const gitWorkingFolder = (runner: Runner): WorkingFolder => ({
  top: topOf(runner),
  at: async (cwd) => {
    const head = await runner.git(cwd, "rev-parse", "HEAD");
    return readAs(head, (commit) => commitSchema.parse(commit));
  },
  onBranch: async (cwd) => {
    const asked = await runner.run(cwd, null, ["branch", "--show-current"]);
    return onward(asked, (ended) => inCheckout(ended, branchOf));
  },
  files: (cwd) => namesIn(runner, cwd, ["--cached", "--others", "--exclude-standard"]),
  keeps: async (cwd, path) => {
    const asked = ["--cached", "--full-name", "--", `:(top,literal)${path}`];
    const kept = await namesIn(runner, cwd, asked);
    return readAs(kept, (paths) => paths.includes(path));
  },
  changed: changedIn(runner),
  unsettled: async (cwd) => {
    const stopped = await Promise.all(STOPPED.map((ref) => commitAt(runner, cwd, ref)));
    return readAs(allOf(stopped), (commits) => commits.some((commit) => commit !== null));
  },
});
