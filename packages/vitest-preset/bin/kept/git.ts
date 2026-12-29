import { isAbsolute, join, relative, resolve } from "node:path";
import { LANDING_MARK, landingsIn, landingsLogSchema } from "#src/daily/testsKept/atLanding.ts";
import {
  type ListedCommit,
  listedCommitSchema,
  type RepoRoot,
  type TestsRecord,
} from "#src/daily/testsKept/testsKept.contract.ts";
import { changedPathSchema, type FileText } from "#src/quick/quick.contract.ts";
import { argumentsOf, ran } from "#bin/ran.ts";

/** What `pnpm tests:kept` asks git, which is only read (slice-047f). */

const git = async (root: RepoRoot, args: ReturnType<typeof argumentsOf>): Promise<FileText> => {
  const cwd = changedPathSchema.parse(root);
  const { status, stdout, stderr } = await ran({ cwd, command: "git", args });
  if (status !== 0) throw new Error(`git ${args.join(" ")}: ${stderr}`);
  return stdout;
};

/**
 * What isn't committed would be kept under the commit's name, and a landing's record is never written over: so that's refused, a
 * file git hasn't been told of too. The records themselves may be in the repo, just written.
 */
export const refuseUncommitted = async (
  root: RepoRoot,
  folder: ReturnType<typeof join>,
): Promise<void> => {
  const inside = relative(root, resolve(folder));
  const itsOwn =
    inside.startsWith("..") || isAbsolute(inside)
      ? []
      : ["tests.json", "landings"].map((name) => `:(exclude)${join(inside, name)}`);
  const asks = argumentsOf("status", "--porcelain", "--untracked-files=all", "--", ".", ...itsOwn);
  const changed = await git(root, asks);
  if (changed !== "")
    throw new Error(`not committed, so it isn't what the commit has:\n${changed.trimEnd()}`);
};

/** The commit it's run at. */
export const commitNow = async (root: RepoRoot): Promise<ListedCommit> => {
  const head = await git(root, argumentsOf("rev-parse", "HEAD"));
  return listedCommitSchema.parse(head.trim());
};

/** Each commit on the branch's own line since the last record, a merge by what it brought. */
export const landingsSince = async (
  root: RepoRoot,
  was: TestsRecord | null,
  now: TestsRecord,
): Promise<ReturnType<typeof landingsIn>> => {
  if (was === null) return [];
  const args = argumentsOf(
    "-c",
    "core.quotepath=off",
    "log",
    "--first-parent",
    "--diff-merges=first-parent",
    "--no-renames",
    "--no-color",
    "--name-only",
    `--format=${LANDING_MARK}%H %s`,
    `${was.commit}..${now.commit}`,
  );
  const log = await git(root, args);
  return landingsIn(landingsLogSchema.parse(log));
};

/** The commit that a repo's files are, all of them; null where any isn't committed, or git couldn't say. */
export const commitWhole = async (root: RepoRoot): Promise<ListedCommit | null> => {
  try {
    const changed = await git(root, argumentsOf("status", "--porcelain", "--untracked-files=all"));
    const commit = await commitNow(root);
    return changed === "" ? commit : null;
  } catch {
    return null;
  }
};
