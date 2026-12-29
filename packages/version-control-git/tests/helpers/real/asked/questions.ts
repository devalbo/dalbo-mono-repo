import type { Commit } from "dalbo-facts";
import { type FileText, fileTextSchema } from "dalbo-facts";
import { EVERYWHERE } from "dalbo-version-control";
import type { Asks } from "#tests/helpers/real/asks.ts";
import type { Repo } from "#tests/helpers/real/repo.ts";
import { branchOf, pathOf, type StepWord } from "#tests/helpers/real/words.ts";
import { inWords } from "./attempts.ts";

/** Every question of an interface asked of one repo, and each answer in words (slice-066). */

export type Answers = ReadonlyMap<StepWord, StepWord>;
/** Asks them all. */
export type AsksAll = () => Promise<Answers>;

/** All at once, as nothing here waits for another. */
const answersTo = async (asked: Readonly<Record<StepWord, Promise<unknown>>>): Promise<Answers> => {
  const answers = await Promise.all(Object.values(asked));
  return new Map(Object.keys(asked).map((question, at) => [question, inWords(answers[at])]));
};

/** Of the folder worked in. */
export const ofFolder =
  ({ folder, depths, changedSince }: Asks, { folder: cwd }: Repo, first: Commit): AsksAll =>
  () =>
    answersTo({
      top: folder.top(cwd),
      at: folder.at(cwd),
      atByFiles: depths.atByFiles(cwd),
      onBranch: folder.onBranch(cwd),
      files: folder.files(cwd),
      keeps: folder.keeps(cwd, pathOf("both.txt")),
      changed: folder.changed(cwd, EVERYWHERE),
      changedSince: changedSince(cwd, first),
      unsettled: folder.unsettled(cwd),
    });

/** Words that no file of a scenario's has had. */
export const NEVER_HAD: FileText = fileTextSchema.parse("words that were never in any file\n");

/** Of what's committed: `first` and `last`, two commits of "main", the branch the folder is on; "side" the one that was merged. */
export const ofHistory =
  ({ history, depths }: Asks, { folder: cwd }: Repo, first: Commit, last: Commit): AsksAll =>
  () => {
    const [main, side, file] = [branchOf("main"), branchOf("side"), pathOf("docs/A.txt")];
    return answersTo({
      whichRepo: history.whichRepo(cwd),
      isWhole: history.isWhole(cwd),
      headOf: history.headOf(cwd, main),
      sharedHeadOf: history.sharedHeadOf(cwd, main),
      beenAt: history.beenAt(cwd, main, first),
      partedFrom: history.partedFrom(cwd, side),
      leftAt: history.leftAt(cwd, first),
      said: history.said(cwd, first, last),
      steps: history.steps(cwd, null),
      has: history.has(cwd, main, file),
      textsAt: history.textsAt(cwd, last, [file]),
      filesAt: history.filesAt(cwd, last, pathOf("docs")),
      everHeld: depths.everHeld(cwd, { upTo: last, path: file, words: NEVER_HAD }),
      hashOf: depths.hashOf(cwd, NEVER_HAD),
    });
  };

/** Of a stopped merge: what's in conflict, and the three texts of one file merged by line. */
export const ofConflicts =
  ({ conflicts }: Asks, { folder: cwd }: Repo): AsksAll =>
  async () => {
    const found = await conflicts.inConflict(cwd);
    const versions = found?.find(({ file }) => file === "both.txt")?.versions;
    if (versions === undefined || versions === null)
      throw new Error("both.txt isn't in conflict there");
    const { base, ours, theirs } = versions;
    const texts = { base: base.text, ours: ours.text, theirs: theirs.text };
    return answersTo({
      inConflict: Promise.resolve(found),
      mergedByLine: conflicts.mergedByLine(cwd, texts),
    });
  };
