import { type Commit, type FileText, fileTextSchema } from "dalbo-facts";
import { EVERYWHERE } from "dalbo-version-control";
import type { Asks } from "#tests/helpers/real/asks.ts";
import type { Repo } from "#tests/helpers/real/repo.ts";
import { branchOf, pathOf, type StepWord } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";
import { inWords } from "./attempts.ts";

/** Every question of an interface asked of one repo, and each answer in words (slice-066). */

export type Answers = ReadonlyMap<StepWord, StepWord>;
/** Asks them all. */
export type AsksAll = () => Promise<Answers>;

const said = async <T>(asked: Promise<T>): Promise<StepWord> => {
  const answer = await asked;
  return inWords(answer);
};
/** All at once, as nothing here waits for another. */
const answersTo = async (
  asked: Readonly<Record<StepWord, Promise<StepWord>>>,
): Promise<Answers> => {
  const answers = await Promise.all(Object.values(asked));
  return new Map(Object.keys(asked).map((question, at) => [question, answers[at] ?? ""]));
};

/** Of the folder worked in. */
export const ofFolder =
  ({ folder, depths, changedSince }: Asks, { folder: cwd }: Repo, first: Commit): AsksAll =>
  () =>
    answersTo({
      top: said(folder.top(cwd)),
      at: said(folder.at(cwd)),
      atByFiles: said(depths.atByFiles(cwd)),
      onBranch: said(folder.onBranch(cwd)),
      files: said(folder.files(cwd)),
      keeps: said(folder.keeps(cwd, pathOf("both.txt"))),
      changed: said(folder.changed(cwd, EVERYWHERE)),
      changedSince: said(changedSince(cwd, first)),
      unsettled: said(folder.unsettled(cwd)),
    });

/** Words that no file of a scenario's has had. */
export const NEVER_HAD: FileText = fileTextSchema.parse("words that were never in any file\n");

/** Of what's committed: `first` and `last`, two commits of "main", the branch the folder is on; "side" the one that was merged. */
export const ofHistory =
  ({ history, depths }: Asks, { folder: cwd }: Repo, first: Commit, last: Commit): AsksAll =>
  () => {
    const [main, side, file] = [branchOf("main"), branchOf("side"), pathOf("docs/A.txt")];
    return answersTo({
      whichRepo: said(history.whichRepo(cwd)),
      isWhole: said(history.isWhole(cwd)),
      headOf: said(history.headOf(cwd, main)),
      sharedHeadOf: said(history.sharedHeadOf(cwd, main)),
      beenAt: said(history.beenAt(cwd, main, first)),
      partedFrom: said(history.partedFrom(cwd, side)),
      leftAt: said(history.leftAt(cwd, first)),
      said: said(history.said(cwd, first, last)),
      steps: said(history.steps(cwd, null)),
      has: said(history.has(cwd, main, file)),
      textsAt: said(history.textsAt(cwd, last, [file])),
      filesAt: said(history.filesAt(cwd, last, pathOf("docs"))),
      everHeld: said(depths.everHeld(cwd, { upTo: last, path: file, words: NEVER_HAD })),
      hashOf: said(depths.hashOf(cwd, NEVER_HAD)),
    });
  };

/** Texts of which one has a zero byte in it. */
export const NOT_LINES = {
  base: fileTextSchema.parse("was\n"),
  ours: fileTextSchema.parse("us\0\n"),
  theirs: fileTextSchema.parse("them\n"),
};
/** Of a stopped merge: what's in conflict, and the three texts of one file merged by line. */
export const ofConflicts =
  ({ conflicts }: Asks, { folder: cwd }: Repo): AsksAll =>
  async () => {
    const found = await valueOf(conflicts.inConflict(cwd));
    const versions = found?.find(({ file }) => file === "both.txt")?.versions;
    if (versions === undefined || versions === null)
      throw new Error("both.txt isn't in conflict there");
    const { base, ours, theirs } = versions;
    const texts = { base: base.text, ours: ours.text, theirs: theirs.text };
    return answersTo({
      inConflict: Promise.resolve(inWords(found)),
      mergedByLine: said(conflicts.mergedByLine(cwd, texts)),
    });
  };
