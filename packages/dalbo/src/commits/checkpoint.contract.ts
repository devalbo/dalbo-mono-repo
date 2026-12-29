import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Context, Processes } from "#src/adapters/ports.ts";
import {
  type FilePath,
  branchNameSchema,
  commitSchema,
  type MeasureValue,
  measureValueSchema,
} from "dalbo-facts";
import type { CommandError, CommandResult } from "#src/commands/result.ts";
import type { WriteArgs } from "#src/commands/storeAccess.ts";
import type { PagesFound } from "dalbo-store-interface";

/**
 * slice-033b's contract as code: types and schemas, so it typechecks and runs nothing. What each does, the refusals and
 * the cases are in `contract.md`. Changed only through the slice's owner.
 */

/** What `StillCurrent` throws: the refusal an open of the store would give now, for the command to give. */
export interface StoreMovedOnOf extends Error {
  readonly refusal: CommandError;
}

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
