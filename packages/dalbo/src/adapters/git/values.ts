import { type ShownWords, shownWords } from "dalbo-brands";
import type {
  AnswerAt,
  Branches,
  Checkpoints,
  CommitUnknown,
  Failed,
  History,
  StartLooks,
  TriedMerges,
  ValuesOf,
  WorkingFolder,
} from "dalbo-version-control";

/**
 * Version control's parts as dalbo's own commands have them: each question's answer alone, and a failure ends the command, by the one
 * throw there is for it. Until those commands are brought to answers too, in the slice that clears dalbo of its throws (slice-057o).
 */

/** What ended the command, by the name and in the words it's always been printed with. */
class CouldNotAnswerError extends Error {
  override readonly name: "CommitUnknownError" | "VersionControlFailedError";

  constructor(name: CouldNotAnswerError["name"], said: ShownWords) {
    super(said);
    this.name = name;
  }
}
const endedBy = (came: CommitUnknown | Failed): CouldNotAnswerError =>
  came.is === "failed"
    ? new CouldNotAnswerError("VersionControlFailedError", came.said)
    : new CouldNotAnswerError("CommitUnknownError", shownWords(`no commit ${came.commit} here`));

/** The answer to one question. */
export const valueOf = async <Value>(asked: Promise<AnswerAt<Value>>): Promise<Value> => {
  const came = await asked;
  if (came.is !== "answered") throw endedBy(came);
  return came.answer;
};

export const folderValues = (folder: WorkingFolder): ValuesOf<WorkingFolder> => ({
  top: (cwd) => valueOf(folder.top(cwd)),
  at: (cwd) => valueOf(folder.at(cwd)),
  onBranch: (cwd) => valueOf(folder.onBranch(cwd)),
  files: (cwd) => valueOf(folder.files(cwd)),
  keeps: (cwd, path) => valueOf(folder.keeps(cwd, path)),
  changed: (cwd, asked) => valueOf(folder.changed(cwd, asked)),
  unsettled: (cwd) => valueOf(folder.unsettled(cwd)),
});

export const historyValues = (history: History): ValuesOf<History> => ({
  whichRepo: (cwd) => valueOf(history.whichRepo(cwd)),
  isWhole: (cwd) => valueOf(history.isWhole(cwd)),
  headOf: (cwd, branch) => valueOf(history.headOf(cwd, branch)),
  sharedHeadOf: (cwd, branch) => valueOf(history.sharedHeadOf(cwd, branch)),
  beenAt: (cwd, branch, commit) => valueOf(history.beenAt(cwd, branch, commit)),
  partedFrom: (cwd, branch) => valueOf(history.partedFrom(cwd, branch)),
  leftAt: (cwd, from) => valueOf(history.leftAt(cwd, from)),
  said: (cwd, from, to) => valueOf(history.said(cwd, from, to)),
  steps: (cwd, since) => valueOf(history.steps(cwd, since)),
  has: (cwd, branch, path) => valueOf(history.has(cwd, branch, path)),
  textsAt: (cwd, commit, paths) => valueOf(history.textsAt(cwd, commit, paths)),
  filesAt: (cwd, commit, folder) => valueOf(history.filesAt(cwd, commit, folder)),
});

export const branchesValues = ({
  sliceStart,
  branchesAt,
  startSlice,
}: Branches): ValuesOf<Branches> => ({
  sliceStart: (cwd, branch, onto) => valueOf(sliceStart(cwd, branch, onto)),
  branchesAt: (cwd, asked) => valueOf(branchesAt(cwd, asked)),
  startSlice,
});

export const startLooksValues = (looks: StartLooks): ValuesOf<StartLooks> => ({
  worktrees: (cwd) => valueOf(looks.worktrees(cwd)),
  branchHas: (cwd, branch, onto) => valueOf(looks.branchHas(cwd, branch, onto)),
});

export const checkpointsValues = (checkpoints: Checkpoints): ValuesOf<Checkpoints> => ({
  state: (top) => valueOf(checkpoints.state(top)),
  changed: (top, paths) => valueOf(checkpoints.changed(top, paths)),
  stage: (top, paths, may) => valueOf(checkpoints.stage(top, paths, may)),
  commit: (top, subject, tree) => valueOf(checkpoints.commit(top, subject, tree)),
  unstage: (top) => valueOf(checkpoints.unstage(top)),
});

export const mergesValues = (merges: TriedMerges): ValuesOf<TriedMerges> => ({
  headOf: (cwd, branch) => valueOf(merges.headOf(cwd, branch)),
  between: (cwd, onto, head) => valueOf(merges.between(cwd, onto, head)),
});
