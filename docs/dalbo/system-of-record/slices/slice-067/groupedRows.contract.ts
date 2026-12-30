import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  agentNameSchema,
  becauseFreeTextSchema,
  commandFreeTextSchema,
  rowIdSchema,
  runIdSchema,
  sliceIdSchema,
  timestampSchema,
} from "#src/kinds/brands.ts";
import { rowKindSchema } from "#src/kinds/lists.ts";
import { bothOrNeither, setWhen } from "#src/kinds/rules.ts";
import { repoIdSchema } from "#src/stores/storeWhere.ts";

/**
 * slice-067: one migration adds the rows for check runs, a slice's parents, paused slices, who does what on a slice, queues and themes (devalbo, 2026-12-28: "anything that requires migrations, i'd rather
 * hold those off and group them up"). By cl-albo1, 2026-12-28. In `packages/facts/src/kinds/`, each kind on the page it belongs to.
 *
 * **Fifteen new kinds, and no field added to one there is.** A row's id is made from all of it, so a field more on `runStarted` would give each run kept already a new id, and leave what names it
 * naming nothing. Every kind has its author, as all do. `RowKind` takes these fifteen as well. The last three, `queuePlaceTaken`, `themeGiven` and `themeTaken`, by cl-albo1, 2026-12-30.
 *
 * **One field is added to `rowBlocked`, of which no row was ever written:** `blockedTill`, a `WaitsTill` or null, null being `landed` (cl-ops1/1096). `GROUPED_KINDS_NEEDS` below has it.
 *
 * **Where two rows are about the same thing, the later wins, and of two at the same time the one with the greater id,** so that every store works out the same.
 */

/** A word of a list a workspace keeps, never one the store knows: a word added or renamed is no migration. */
const WORD = defaultBranded(
  "WorkspaceWord",
  z
    .string()
    .max(250)
    .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u),
).schema();
const IN_A_REPO = { repoId: repoIdSchema, atTime: timestampSchema };
const OF_A_SLICE = { ...IN_A_REPO, sliceId: sliceIdSchema };

// ---- A slice's parents

/**
 * A slice's parents now: the one it was added with (`sliceAdded`), and each added, less each removed. Adding one that would make a slice its own
 * ancestor is the command's to refuse, slice-058's.
 */
export const sliceParentAddedSchema = z.strictObject({
  ...OF_A_SLICE,
  parentSliceId: sliceIdSchema,
  parentBecause: becauseFreeTextSchema,
});
export const sliceParentRemovedSchema = z.strictObject({
  ...OF_A_SLICE,
  parentSliceId: sliceIdSchema,
  parentBecause: becauseFreeTextSchema,
});

// ---- A slice paused

/** How far what's waited for has to have come: `landed` or `handed-off`, where a workspace says none of its own. */
export const waitsTillSchema = defaultBranded("WaitsTill", WORD).schema();
export const pauseIdSchema = defaultBranded("PauseId", rowIdSchema).schema();
/**
 * A slice that was under way and stopped: a mark beside its state, which stays what it was. **One that can't start before another is a `rowBlocked`,** slice-020's, and not this. Several of either
 * may hold at once, each ended by itself.
 *
 * What it waits for is a row, as another slice's `sliceAdded`; or an agent, as devalbo, for what they're to say; or both; or only the words. **One that waits for a slice is over once that has come
 * as far as `waitsTill`,** worked out as it's looked at, with no row. A hand-off is no row till slice-003b, so till then that wait is ended by hand. A slice that was dropped ends nothing: the
 * pause is shown as waiting for one that was dropped, and somebody says what's next. **One that waits for an agent, with a slice or without, is ended by hand:** the slice's coming isn't the
 * agent's word.
 */
export const slicePausedSchema = z
  .strictObject({
    ...OF_A_SLICE,
    pausedBecause: becauseFreeTextSchema,
    waitsForKind: rowKindSchema.nullable(),
    waitsForId: rowIdSchema.nullable(),
    waitsTill: waitsTillSchema.nullable(),
    waitsForAgent: agentNameSchema.nullable(),
  })
  .refine((row) => bothOrNeither(row.waitsForKind, row.waitsForId), {
    error: "a pause waits for a row by its kind and its id, or for none",
  })
  .refine((row) => setWhen(row.waitsTill, row.waitsForKind === "sliceAdded"), {
    error: "a pause says how far a slice has to have come when, and only when, it waits for one",
  });
/** With its slice, so that it's in the same log of the JSON store as the pause it ends (cl-rv1/889#1). */
export const sliceResumedSchema = z.strictObject({
  ...OF_A_SLICE,
  pauseId: pauseIdSchema,
  resumedBecause: becauseFreeTextSchema.nullable(),
});

// ---- Who does what on a slice

/** `designs`, `builds`, `checks` or `reviews`, where a workspace says none of its own (devalbo, 2026-12-28). Checked against its list as it's written, and never as it's read. */
export const sliceRoleSchema = defaultBranded("SliceRole", WORD).schema();
/** Several may have one role, and one may have several. The slice's owner is as it is. Why, and who asked, are in the row, null where nobody said, as a queue's place has them (cl-rp1/1045). */
const OF_A_ROLE = {
  ...OF_A_SLICE,
  sliceRole: sliceRoleSchema,
  roleAgent: agentNameSchema,
  roleBecause: becauseFreeTextSchema.nullable(),
  askedByAgent: agentNameSchema.nullable(),
};
export const sliceRoleGivenSchema = z.strictObject(OF_A_ROLE);
export const sliceRoleTakenSchema = z.strictObject(OF_A_ROLE);

// ---- A queue's order

/** `design`, `build`, `roadmap`, or `agent`, one agent's own. A word, so that another queue is no migration; but `agent` is the store's, and can't be renamed. Any queue may name an agent, and `agent` has to: slice-071 may have more than one of an agent's own. Which others do is the commands' to hold. */
export const queueNameSchema = defaultBranded("QueueName", WORD).schema();
const OF_A_QUEUE = {
  ...IN_A_REPO,
  queueName: queueNameSchema,
  queueAgent: agentNameSchema.nullable(),
};
/** Why, and who asked, null where nobody said: in the row, since a `commandRan` names no row that it wrote (cl-ops1/1559). A command may refuse a change that says neither. */
const WHO_ASKED = {
  placeBecause: becauseFreeTextSchema.nullable(),
  askedByAgent: agentNameSchema.nullable(),
};
interface OfAQueue {
  readonly queueName: Inferred<typeof queueNameSchema>;
  readonly queueAgent: Inferred<typeof agentNameSchema> | null;
}
const agentsOwn = (row: OfAQueue) => row.queueName !== "agent" || row.queueAgent !== null;
const AGENTS_OWN = { error: "the queue called agent says whose it is" };

/**
 * What's in a queue is worked out; its order is too, but for these. `after` is null for the top. **The order is its moves and its takings done over again, one after another, by their time and then their id, each on the order as it is by then.** One that's finished or dropped stays in while
 * they're done, and is left out at the end: so what was placed after it is still where it was. Where a move's `after` isn't in the order by then, it goes to the end. So two at once can't make a ring, and every store comes to the same. A question to devalbo is no row till slice-050, so it has no place till then.
 */
export const queuePlaceMovedSchema = z
  .strictObject({
    ...OF_A_QUEUE,
    ...WHO_ASKED,
    movedKind: rowKindSchema,
    movedId: rowIdSchema,
    afterKind: rowKindSchema.nullable(),
    afterId: rowIdSchema.nullable(),
  })
  .refine(agentsOwn, AGENTS_OWN)
  .refine((row) => bothOrNeither(row.afterKind, row.afterId), {
    error: "a place is after a row by its kind and its id, or at the top",
  });
/**
 * A place taken away, done in its turn among the moves: the later of this and a `queuePlaceMoved` of the same thing is what holds. **In a queue whose things are worked out it's there still, where it would have been;** in `roadmap`,
 * which has only what was given a place, it's off, and in the backlog again. What's finished, or dropped, comes off by itself, with no row: so each of these in `roadmap` is something taken off unfinished.
 */
export const queuePlaceTakenSchema = z
  .strictObject({ ...OF_A_QUEUE, ...WHO_ASKED, takenKind: rowKindSchema, takenId: rowIdSchema })
  .refine(agentsOwn, AGENTS_OWN);
export const queuePieceFreeTextSchema = defaultBranded(
  "QueuePieceFreeText",
  z.string().min(1).max(4000),
).schema();
/** Work that's no slice and no message. It goes to the end. */
export const queuePieceAddedSchema = z
  .strictObject({ ...OF_A_QUEUE, pieceText: queuePieceFreeTextSchema })
  .refine(agentsOwn, AGENTS_OWN);
export const queuePieceIdSchema = defaultBranded("QueuePieceId", rowIdSchema).schema();
export const queuePieceEndedSchema = z
  .strictObject({
    ...IN_A_REPO,
    pieceId: queuePieceIdSchema,
    pieceWas: z.enum(["done", "dropped"]),
    endedBecause: becauseFreeTextSchema.nullable(),
  })
  .refine((row) => row.pieceWas === "done" || row.endedBecause !== null, {
    error: "a piece of work that's dropped says why",
  });

// ---- A theme

/**
 * What a slice, or an idea, is for: `themeSliceId` is a slice labelled `theme`, by a `rowLabelled`, which the command holds and the store doesn't. One may have several, and each is ended by itself:
 * of a theme given and taken from the same thing, the later holds. **It's apart from a slice's parents,** which are the work it's a part of. What done means for a theme is a page,
 * `slices/<slice>/theme.md`, a `referenceAttached` on its slice with its blob, so that one changed since is seen. **It's over by a `rowSettled` on its slice, `accepted` or `dropped`, with why, and by that alone:** a command
 * refuses it a slice's state. **What's said of a row by mistake is undone by a `rowSettled` on that row, `dropped`:** a label, an end or a page (cl-rp1/1041).
 */
const OF_A_THEME = {
  ...IN_A_REPO,
  themeSliceId: sliceIdSchema,
  themedKind: rowKindSchema,
  themedId: rowIdSchema,
  themeBecause: becauseFreeTextSchema,
  askedByAgent: agentNameSchema.nullable(),
};
export const themeGivenSchema = z.strictObject(OF_A_THEME);
export const themeTakenSchema = z.strictObject(OF_A_THEME);

// ---- A run of the checks, beside its `runStarted` and `runEnded`

/**
 * **Every field of a run's rows is from its lines in the log, and none from whoever puts them in,** by one function that `dalbo check` and `facts migrate` both use: so the two make the very same
 * row, and it's there once (cl-rv1/889#2). `machineName` and `worktreeName` on `runStarted` are the line's too, and its `cacheIgnored` is yes only where `cacheUsed` is `none`.
 *
 * **Free text is scrubbed,** `startedWords` a word at a time, so that it stays a JSON list. A scrub that's changed later would give another row, so a run whose `loggedAs` is in the store is
 * passed over (cl-vk7/726#3).
 */

export const checkWordSchema = defaultBranded("CheckWord", WORD).schema();
/** The words started, as a JSON list, so each is had again just as it was. */
export const startedWordsSchema = defaultBranded("StartedWords", commandFreeTextSchema).schema();
/** A row holds whole numbers alone: a load of 9.41 is 941. */
export const loadHundredthsSchema = defaultBranded("LoadHundredths", z.int().min(0)).schema();
export const coreCountSchema = defaultBranded("CoreCount", z.int().min(1)).schema();
export const checkExitCodeSchema = defaultBranded("CheckExitCode", z.int().min(0)).schema();

/** The run's id in the log: the one on the screen, in a hand-off, and on its report's folder. `runId` is its `runStarted`'s, another. */
export const loggedRunIdSchema = defaultBranded("LoggedRunId", runIdSchema).schema();
export const filesUncommittedSchema = defaultBranded("FilesUncommitted", z.boolean()).schema();
export const treeMovedSchema = defaultBranded("TreeMoved", z.boolean()).schema();

/** What slice-003a4's log says as a run began, that `runStarted` has no place for. `cacheUsed` null: the program ended without a word, so what it left out isn't known. */
export const checkRunStartedSchema = z.strictObject({
  atTime: timestampSchema,
  runId: runIdSchema,
  loggedAs: loggedRunIdSchema,
  checkedBefore: checkWordSchema.nullable(),
  cacheUsed: checkWordSchema.nullable(),
  filesUncommitted: filesUncommittedSchema,
  runFor: becauseFreeTextSchema.nullable(),
  startedWords: startedWordsSchema,
  typedInFolder: commandFreeTextSchema,
  loadAtStart: loadHundredthsSchema.nullable(),
  coreCount: coreCountSchema.nullable(),
});
/** A check that was left out of a run, or that failed in it, one a row, since a row holds no list. One left out makes the run partial, and never its commit's pass. `atTime` is the run's beginning for one left out, and its stage's end for one that failed. */
export const checkInRunSchema = z.strictObject({
  atTime: timestampSchema,
  runId: runIdSchema,
  checkNamed: checkWordSchema,
  checkWas: z.enum(["left-out", "failed"]),
});
/** How it ended, by what was told and the exit together. A run that never ended has none, and its `runEnded` is `stopped`, at the time of its last line. `disagrees` is a failure, and says how the two differ. The exit code is null where a signal ended it. */
export const checkRunEndedSchema = z
  .strictObject({
    atTime: timestampSchema,
    runId: runIdSchema,
    checkRunWas: z.enum(["passed", "failed", "disagrees"]),
    disagreesBecause: becauseFreeTextSchema.nullable(),
    checkExitCode: checkExitCodeSchema.nullable(),
    treeMoved: treeMovedSchema,
  })
  .refine((row) => setWhen(row.disagreesBecause, row.checkRunWas === "disagrees"), {
    error: "a run says how the two differ when, and only when, they do",
  });

/** The fifteen, by name: what `KINDS` takes. */
export const GROUPED_KINDS = {
  sliceParentAdded: sliceParentAddedSchema,
  sliceParentRemoved: sliceParentRemovedSchema,
  slicePaused: slicePausedSchema,
  sliceResumed: sliceResumedSchema,
  sliceRoleGiven: sliceRoleGivenSchema,
  sliceRoleTaken: sliceRoleTakenSchema,
  queuePlaceMoved: queuePlaceMovedSchema,
  queuePlaceTaken: queuePlaceTakenSchema,
  queuePieceAdded: queuePieceAddedSchema,
  queuePieceEnded: queuePieceEndedSchema,
  themeGiven: themeGivenSchema,
  themeTaken: themeTakenSchema,
  checkRunStarted: checkRunStartedSchema,
  checkInRun: checkInRunSchema,
  checkRunEnded: checkRunEndedSchema,
};

/** Those `RUN_KINDS` takes too: the JSON store puts a run's rows in `runs/` by it, and would have these in `days/`, away from their run. */
export const GROUPED_RUN_KINDS = {
  checkRunStarted: checkRunStartedSchema,
  checkInRun: checkInRunSchema,
  checkRunEnded: checkRunEndedSchema,
};

/** What `rowBlocked` gains. */
export const GROUPED_KINDS_NEEDS = {
  rowBlocked: { blockedTill: waitsTillSchema.nullable() },
};
