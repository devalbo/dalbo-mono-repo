const id = "8QmTq0aXb1cD2eF3gH4iJw";
const at = "2026-12-28T06:00:00.000Z";
const repo = { repoId: "45c323c3d533", atTime: at };
const slice = { ...repo, sliceId: "slice-003a4" };
const parent = { ...slice, parentSliceId: "slice-047", parentBecause: "it goes with the checks" };
const paused = {
  ...slice,
  pausedBecause: "its build needs the built dalbo",
  waitsForKind: "sliceAdded",
  waitsForId: id,
  waitsTill: "landed",
  waitsForAgent: null,
};
const forNoRow = { ...paused, waitsForKind: null, waitsForId: null, waitsTill: null };
const role = {
  ...slice,
  sliceRole: "builds",
  roleAgent: "cl-rv1",
  roleBecause: "it has the room",
  askedByAgent: "devalbo",
};
const own = { ...repo, queueName: "agent", queueAgent: "cl-rp1" };
const build = { ...repo, queueName: "build", queueAgent: null };
const why = { placeBecause: "its build is needed first", askedByAgent: "devalbo" };
const moved = { ...why, movedKind: "sliceAdded", movedId: id, afterKind: null, afterId: null };
const roadmap = { ...repo, queueName: "roadmap", queueAgent: null };
const taken = { ...why, takenKind: "sliceAdded", takenId: id };
const theme = {
  ...repo,
  askedByAgent: null,
  themeSliceId: "slice-049",
  themedKind: "sliceAdded",
  themedId: id,
  themeBecause: "it makes messages a package",
};
const began = {
  atTime: at,
  runId: id,
  loggedAs: id,
  checkedBefore: "review",
  cacheUsed: "allowed",
  filesUncommitted: false,
  runFor: null,
  startedWords: '["node","bin/checks.ts"]',
  typedInFolder: ".",
  loadAtStart: 941,
  coreCount: 14,
};
const ended = {
  atTime: at,
  runId: id,
  checkRunWas: "passed",
  disagreesBecause: null,
  checkExitCode: 0,
  treeMoved: false,
};
const inRun = { atTime: at, runId: id, checkNamed: "unit", checkWas: "failed" };
/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  sliceParentAddedSchema: { takes: [parent], refuses: [{ ...parent, parentSliceId: null }] },
  sliceParentRemovedSchema: { takes: [parent], refuses: [{ ...parent, parentBecause: "" }] },
  waitsTillSchema: { takes: ["landed", "handed-off"], refuses: ["Landed", ""] },
  pauseIdSchema: { takes: [id], refuses: ["short"] },
  slicePausedSchema: {
    takes: [
      paused,
      { ...paused, waitsTill: "handed-off" },
      forNoRow,
      { ...forNoRow, waitsForAgent: "devalbo" },
      { ...paused, waitsForAgent: "cl-rv1" },
      { ...paused, waitsForKind: "slikWritten", waitsTill: null },
    ],
    refuses: [
      { ...paused, waitsTill: null },
      { ...forNoRow, waitsTill: "landed" },
      { ...paused, waitsForKind: "slikWritten" },
      { ...paused, waitsForId: null },
      { ...paused, pausedBecause: "" },
    ],
  },
  sliceResumedSchema: {
    takes: [{ ...slice, pauseId: id, resumedBecause: null }],
    refuses: [
      { ...slice, resumedBecause: null },
      { ...repo, pauseId: id, resumedBecause: null },
    ],
  },
  sliceRoleSchema: { takes: ["builds", "signs-off"], refuses: ["Builds", ""] },
  sliceRoleGivenSchema: {
    takes: [role, { ...role, roleBecause: null, askedByAgent: null }],
    refuses: [{ ...role, roleAgent: null }],
  },
  sliceRoleTakenSchema: { takes: [role], refuses: [{ ...role, sliceRole: "a role" }] },
  queueNameSchema: { takes: ["design", "agent"], refuses: ["Design"] },
  queuePlaceMovedSchema: {
    takes: [
      { ...build, ...moved, queueAgent: "cl-rp1" },
      { ...own, ...moved },
      { ...own, ...moved, placeBecause: null, askedByAgent: null },
      { ...build, ...moved, afterKind: "slikWritten", afterId: id },
    ],
    refuses: [
      { ...own, ...moved, queueAgent: null },
      { ...build, ...moved, afterId: id },
      { ...build, ...moved, placeBecause: "" },
    ],
  },
  queuePlaceTakenSchema: {
    takes: [
      { ...roadmap, ...taken },
      { ...own, ...taken },
      { ...own, ...taken, placeBecause: null },
    ],
    refuses: [
      { ...own, ...taken, queueAgent: null },
      { ...roadmap, ...taken, takenId: null },
      { ...roadmap, ...moved },
    ],
  },
  themeGivenSchema: {
    takes: [theme, { ...theme, themedKind: "slikWritten" }],
    refuses: [
      { ...theme, themeBecause: "" },
      { ...theme, themeSliceId: null },
      { ...theme, themedId: null },
    ],
  },
  themeTakenSchema: { takes: [theme], refuses: [{ ...theme, themeBecause: null }] },
  queuePieceFreeTextSchema: { takes: ["count the smells again"], refuses: [""] },
  queuePieceAddedSchema: {
    takes: [{ ...own, pieceText: "count the smells again" }],
    refuses: [{ ...own, queueAgent: null, pieceText: "one" }],
  },
  queuePieceIdSchema: { takes: [id], refuses: [""] },
  queuePieceEndedSchema: {
    takes: [
      { ...repo, pieceId: id, pieceWas: "done", endedBecause: null },
      { ...repo, pieceId: id, pieceWas: "dropped", endedBecause: "slice-023h counts them" },
    ],
    refuses: [
      { ...repo, pieceId: id, pieceWas: "dropped", endedBecause: null },
      { ...repo, pieceId: id },
    ],
  },
  checkWordSchema: { takes: ["left-out"], refuses: ["Left out"] },
  startedWordsSchema: { takes: [began.startedWords], refuses: [""] },
  loadHundredthsSchema: { takes: [0, 941], refuses: [9.41, -1] },
  coreCountSchema: { takes: [14], refuses: [0] },
  checkExitCodeSchema: { takes: [0, 137], refuses: [-1] },
  loggedRunIdSchema: { takes: [id], refuses: ["short"] },
  filesUncommittedSchema: { takes: [true, false], refuses: [null, "yes"] },
  treeMovedSchema: { takes: [true, false], refuses: [null, 1] },
  checkRunStartedSchema: {
    takes: [
      began,
      { ...began, checkedBefore: null, cacheUsed: null, loadAtStart: null, coreCount: null },
    ],
    refuses: [
      { ...began, filesUncommitted: null },
      { ...began, loggedAs: null },
      { ...began, startedWords: undefined },
    ],
  },
  checkInRunSchema: { takes: [inRun], refuses: [{ ...inRun, checkWas: "passed" }] },
  checkRunEndedSchema: {
    takes: [
      ended,
      { ...ended, checkRunWas: "disagrees", disagreesBecause: "exit 0, and a stage failed" },
      { ...ended, checkRunWas: "failed", checkExitCode: null },
    ],
    refuses: [
      { ...ended, checkRunWas: "disagrees" },
      { ...ended, disagreesBecause: "why" },
    ],
  },
};
