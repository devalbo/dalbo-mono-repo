import { isAbsolute, join, relative, resolve } from "node:path";
import { commitSchema, filePathSchema } from "dalbo-facts";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type Answer, readAtOf } from "dalbo-version-control";
import { landingsIn } from "#src/daily/testsKept/atLanding.ts";
import {
  type ListedCommit,
  listedCommitSchema,
  type RepoRoot,
  type TestsRecord,
} from "#src/daily/testsKept/testsKept.contract.ts";
import { versions } from "#bin/versions.ts";

/** What `pnpm tests:kept` asks of version control, which is only read (slice-047f). */

const { folder: working, history } = versions;

/** What its `--json` says it read. */
export const readAt = readAtOf(working);

/** How the program ends where it couldn't look: it says these words, exits 2, and nothing is written. */
const refuse = (why: ShownWords): never => {
  throw new Error(why);
};
/** What version control answered; where it couldn't, the program ends by its words. */
const answerIn = <Value>(came: Answer<Value>): Value =>
  came.is === "failed" ? refuse(came.said) : came.answer;

/**
 * What isn't committed would be kept under the commit's name, and a landing's record is never written over: so that's refused, a
 * new file too. The records themselves may be in the repo, just written.
 */
export const refuseUncommitted = async (
  root: RepoRoot,
  folder: ReturnType<typeof join>,
): Promise<void> => {
  const inside = relative(root, resolve(folder));
  const itsOwn =
    inside.startsWith("..") || isAbsolute(inside)
      ? []
      : ["tests.json", "landings"].map((name) => filePathSchema.parse(join(inside, name)));
  const asked = { within: [], but: itsOwn, ignoredToo: false };
  const came = await working.changed(filePathSchema.parse(root), asked);
  const changed = answerIn(came);
  if (changed.length > 0)
    refuse(shownWords(`not committed, so it isn't what the commit has:\n${changed.join("\n")}`));
};

/** The commit it's run at. */
export const commitNow = async (root: RepoRoot): Promise<ListedCommit> => {
  const head = await working.at(filePathSchema.parse(root));
  return listedCommitSchema.parse(answerIn(head));
};

/** Each commit on the branch's own line since the last record, a merge by what it brought. */
export const landingsSince = async (
  root: RepoRoot,
  was: TestsRecord | null,
): Promise<ReturnType<typeof landingsIn>> => {
  if (was === null) return [];
  const steps = await history.steps(filePathSchema.parse(root), commitSchema.parse(was.commit));
  return landingsIn(answerIn(steps));
};

/** The commit that a repo's files are, all of them; null where any isn't committed, or that can't be told. */
export const commitWhole = async (root: RepoRoot): Promise<ListedCommit | null> => {
  const at = await readAt(root);
  return at.is === "failed" || at.answer.isChanged
    ? null
    : listedCommitSchema.parse(at.answer.commit);
};
