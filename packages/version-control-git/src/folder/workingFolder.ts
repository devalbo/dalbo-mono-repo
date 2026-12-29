import { shownWords } from "dalbo-brands";
import { branchNameSchema, commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import type { OnBranch, WorkingFolder } from "dalbo-version-control";
import { commitAt } from "#src/history/commitAt.ts";
import { type Ended, outputOf, type Printed, printedBy, type Runner } from "#src/runner.ts";
import { changedIn } from "./changed.ts";

/** The folder worked in, by git (slice-066). Reads alone. */

/**
 * git's words for a folder that's in no checkout: in no repo, or in a repo's own files. It ends 128 for every failure, so its words are all
 * there is to tell by. Whoever starts git asks it for English; any other words are a throw, which says them.
 */
const IN_NO_CHECKOUT =
  /^fatal: (?:not a git repository|this operation must be run in a work tree)/u;

const isInNoCheckout = ({ code, stderr }: Ended): boolean =>
  code !== 0 && IN_NO_CHECKOUT.test(stderr);
const topSaid = (args: Parameters<typeof outputOf>[0], ended: Ended): FilePath | null =>
  isInNoCheckout(ended) ? null : filePathSchema.parse(outputOf(args, ended));
const topOf =
  ({ run }: Runner): WorkingFolder["top"] =>
  async (cwd) => {
    const { args, result } = await run(cwd, null, ["rev-parse", "--show-toplevel"]);
    return topSaid(args, result);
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
  { run }: Runner,
  cwd: FilePath,
  words: Parameters<Runner["run"]>[2],
): Promise<readonly FilePath[]> => {
  const { args, result } = await run(cwd, null, ["ls-files", "-z", ...words]);
  const names = printedBy(args, result).split("\0");
  return [...new Set(names)]
    .filter((name) => name !== "")
    .map((name) => filePathSchema.parse(name));
};

/** What git keeps while something is stopped half way. */
const STOPPED = ["MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD"];

export const gitWorkingFolder = (runner: Runner): WorkingFolder => ({
  top: topOf(runner),
  at: async (cwd) => {
    const head = await runner.git(cwd, "rev-parse", "HEAD");
    return commitSchema.parse(head);
  },
  onBranch: async (cwd) => {
    const { args, result } = await runner.run(cwd, null, ["branch", "--show-current"]);
    return isInNoCheckout(result) ? null : branchOf(outputOf(args, result));
  },
  files: (cwd) => namesIn(runner, cwd, ["--cached", "--others", "--exclude-standard"]),
  keeps: async (cwd, path) => {
    const asked = ["--cached", "--full-name", "--", `:(top,literal)${path}`];
    const kept = await namesIn(runner, cwd, asked);
    return kept.includes(path);
  },
  changed: changedIn(runner),
  unsettled: async (cwd) => {
    const stopped = await Promise.all(STOPPED.map((ref) => commitAt(runner, cwd, ref)));
    return stopped.some((commit) => commit !== null);
  },
});
