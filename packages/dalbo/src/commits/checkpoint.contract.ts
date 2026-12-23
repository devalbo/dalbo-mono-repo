import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Context, Processes } from "../adapters/ports.ts";
import type { FilePath, FileText } from "../facts/basics/paths.ts";
import type { CommandError, CommandResult } from "../commands/result.ts";
import type { WriteArgs } from "../commands/storeAccess.ts";
import type { FileOps } from "../facts/json/fileOps.ts";
import type { JsonFiles } from "../facts/json/jsonFiles.ts";
import type { LockHold } from "../facts/json/lockHeld.ts";
import type { Clock } from "../facts/basics/clock.ts";
import type { PagesFound, RenderPorts } from "../facts/json/pages/pagesWritten.ts";
import {
  branchNameSchema,
  commitSchema,
  type DurationMs,
  durationMsSchema,
  type MeasureValue,
  measureValueSchema,
} from "../facts/kinds/brands.ts";
import type { PagePath, PageRow } from "../pages/paths.ts";
import type { JsonPortsTimed } from "../recording/usage/lockTimings.contract.ts";

/**
 * slice-033b's contract as code: types and schemas, so it typechecks and runs nothing. What each does, the refusals and
 * the cases are in `contract.md`. Changed only through the slice's owner.
 */

// ---- The render

/** A page as its rows make it. */
export interface PageMade {
  readonly page: PagePath;
  readonly text: FileText;
}

/** Every page the rows make, by path: the rows gone through once, each text the same as `pageText(page, rows)`. */
export type PagesMade = (rows: readonly PageRow[]) => readonly PageMade[];

/** How a render shares the lock: given, never a default (devalbo). */
export const renderSharingSchema = z.strictObject({
  /** Let go once this long has passed since the turn's first page was begun, a page never cut in two. */
  holdAtMost: durationMsSchema,
  /** The wait before it's taken again: longer than a waiting dalbo's 20 ms. */
  pause: durationMsSchema,
});
export type RenderSharing = Inferred<typeof renderSharingSchema>;
/** What dalbo runs with. */
export const SHARED_LOCK = renderSharingSchema.parse({ holdAtMost: 200, pause: 30 });

/**
 * Asked first under each hold, before a journal is replayed, at each turn and as the staging begins: it looks and judges as an open does, a rebuild stopped
 * partway first. It throws when an open would be refused now, and what asked lets that through.
 */
export type StillCurrent = () => Promise<void>;

/** What a render that lets go is given: the lock to take as often as it needs, and the time. */
export interface SharedRenderPorts extends RenderPorts {
  readonly locking: <R>(body: (hold: LockHold) => Promise<R>) => Promise<R>;
  readonly clock: Clock;
  /** Null when the caller holds the lock already, as `facts import` does: every page in one go, no pause. */
  readonly sharing: RenderSharing | null;
  readonly stillCurrent: StillCurrent;
}

/** What `openJsonStore` is given, so its `everyPage` has `stillCurrent`; `sharing` it knows: null when opened under a hold. */
export interface JsonPortsShared extends JsonPortsTimed {
  readonly stillCurrent: StillCurrent;
}

/** What `StillCurrent` throws: the refusal an open of the store would give now, for the command to give. */
export interface StoreMovedOnOf extends Error {
  readonly refusal: CommandError;
}

/** What a turn has seen, as it has to choose. */
export interface TurnSeen {
  readonly logsChanged: boolean;
  /** Pages still to write, in this folder and in all. */
  readonly leftInFolder: MeasureValue;
  readonly left: MeasureValue;
  /** Since this turn's first page was begun; null before it. */
  readonly writingFor: DurationMs | null;
  /** Turns in a row, up to the one before this, that wrote no page: with 2, and the logs changed again, `make them held`. */
  readonly emptyTurns: MeasureValue;
}
export const turnNextSchema = z.enum([
  "write a page",
  "let go",
  "make them again",
  "make them held",
  "done",
]);
export type TurnNext = Inferred<typeof turnNextSchema>;
/** Pure: what a render does next, apart from the doing. */
export type NextOfTurn = (seen: TurnSeen, sharing: RenderSharing | null) => TurnNext;

/** `JsonStore.everyPage`, over the ports: it takes the lock and lets go of it itself, by `sharing`. */
export type EveryPageShared = (
  ports: SharedRenderPorts,
  files: JsonFiles,
  check: boolean,
) => Promise<PagesFound>;

/** The names of `written`, those written or found right already, taken out of the stale list, and `refused` put in, the list read again. Under the lock. */
export type StaleSettled = (
  ops: FileOps,
  files: JsonFiles,
  settled: { readonly written: readonly PagePath[]; readonly refused: readonly PagePath[] },
) => Promise<void>;

// ---- The checkpoint

/** A file or folder to commit, from the top of the repo that holds the JSON store; a folder's last `/` is dropped. */
export const checkpointPathSchema = defaultBranded(
  "CheckpointPath",
  z
    .string()
    .min(1)
    .overwrite((path) => (path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path))
    .refine(
      (path) =>
        !/[\n\r\0\u2028\u2029]/u.test(path) &&
        !path.split("/").some((part) => ["", ".", "..", ".git"].includes(part)),
      { error: "one file or folder, from the top of the records' repo, with no . or .. in it" },
    ),
).schema();
export type CheckpointPath = Inferred<typeof checkpointPathSchema>;

/** A changed file's name as git gives it, any character in it: nobody types it, so it's never refused. */
export const changedFileSchema = defaultBranded("ChangedFile", z.string().min(1)).schema();
export type ChangedFile = Inferred<typeof changedFileSchema>;

/** Whether a changed file may be staged. False for the store's own files that aren't logs, a half-written one, a page kept by hand. */
export type MayStage = (file: ChangedFile) => boolean;

/** The commit's one line; the repo's own hook has its say on it too. */
export const checkpointSubjectSchema = defaultBranded(
  "CheckpointSubject",
  z
    .string()
    .trim()
    .min(1)
    .refine((line) => !/[\n\r\u2028\u2029]/u.test(line), { error: "a subject is one line" }),
).schema();
export type CheckpointSubject = Inferred<typeof checkpointSubjectSchema>;

/** The tree git made of what's staged: `git write-tree`'s. */
export const stagedTreeSchema = defaultBranded(
  "StagedTree",
  z.string().regex(/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u, "a tree is 40 or 64 hex digits"),
).schema();
export type StagedTree = Inferred<typeof stagedTreeSchema>;

/** git's own words, when it refuses. */
export const gitWordsSchema = defaultBranded("GitWords", z.string()).schema();
export type GitWords = Inferred<typeof gitWordsSchema>;

/** The branch checkpoints are made on. */
export const RECORDS = branchNameSchema.parse("records");

export const checkpointStateSchema = z.strictObject({
  /** Null when no branch is checked out. */
  branch: branchNameSchema.nullable(),
  merging: z.boolean(),
  staged: z.array(changedFileSchema),
});
export type CheckpointState = Inferred<typeof checkpointStateSchema>;

export const stagingSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("staged"), tree: stagedTreeSchema, files: measureValueSchema }),
  z.strictObject({ is: z.literal("nothing") }),
  z.strictObject({ is: z.literal("busy"), stillStaged: z.boolean() }),
]);
export type Staging = Inferred<typeof stagingSchema>;

export const committingSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("committed"), commit: commitSchema }),
  z.strictObject({ is: z.literal("changed") }),
  z.strictObject({ is: z.literal("refused"), words: gitWordsSchema }),
  z.strictObject({ is: z.literal("busy") }),
]);
export type Committing = Inferred<typeof committingSchema>;

/** Whether everything was taken back out, or another git held the index so it couldn't be. */
export const unstagingSchema = z.enum(["unstaged", "busy"]);
export type Unstaging = Inferred<typeof unstagingSchema>;

/** git, for a checkpoint: `Context.checkpoints`. No test runs real git. */
export interface Checkpoints {
  readonly state: (top: FilePath) => Promise<CheckpointState>;
  /** Those of `paths` with a change, a new or a removed file one; a folder, when anything in it has. */
  readonly changed: (
    top: FilePath,
    paths: readonly CheckpointPath[],
  ) => Promise<readonly CheckpointPath[]>;
  /** What's changed under `paths` staged, removals too, but only what `may` says; nothing left staged unless it's `staged`. None changed: `nothing`, and git asked to add nothing. */
  readonly stage: (
    top: FilePath,
    paths: readonly CheckpointPath[],
    may: MayStage,
  ) => Promise<Staging>;
  /** What's staged committed, no path named, if it still makes `tree`. */
  readonly commit: (
    top: FilePath,
    subject: CheckpointSubject,
    tree: StagedTree,
  ) => Promise<Committing>;
  /** Everything staged taken back out, the files as they are. */
  readonly unstage: (top: FilePath) => Promise<Unstaging>;
}

/** `Context`'s part of it, which it extends. */
export interface ContextCheckpoints {
  readonly checkpoints: Checkpoints;
}

/** The adapter, given what it runs git by: `nodeContext` makes it. The commands it runs are a table in `contract.md`. */
export type GitCheckpoints = (processes: Pick<Processes, "run">) => Checkpoints;

export interface CheckpointAsked {
  readonly subject: CheckpointSubject;
  readonly paths: readonly CheckpointPath[];
}

export interface CheckpointMade {
  readonly commit: Inferred<typeof commitSchema>;
  readonly files: MeasureValue;
  readonly pages: PagesFound;
}

export type RecordsCheckpoint = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: CheckpointAsked,
) => Promise<CommandResult<CheckpointMade>>;
