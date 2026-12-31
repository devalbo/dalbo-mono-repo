import { defaultBranded, type Inferred } from "dalbo-brands";
import { branchNameSchema, commitSchema, type FilePath, measureValueSchema } from "dalbo-facts";
import { z } from "zod";
import type { Answer } from "./answers.contract.ts";

/** Some of what's in a folder committed, whoever else is writing there (slice-033b): `records checkpoint`'s own. */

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

/** A changed file's name as the system gives it, any character in it: nobody types it, so it's never refused. */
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

/** What's staged, by the hash of all of it. */
export const stagedTreeSchema = defaultBranded(
  "StagedTree",
  z.string().regex(/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u, "a tree is 40 or 64 hex digits"),
).schema();
export type StagedTree = Inferred<typeof stagedTreeSchema>;

/** The system's own words, when it refuses. */
export const systemWordsSchema = defaultBranded("SystemWords", z.string()).schema();
export type SystemWords = Inferred<typeof systemWordsSchema>;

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
  z.strictObject({ is: z.literal("refused"), words: systemWordsSchema }),
  z.strictObject({ is: z.literal("busy") }),
]);
export type Committing = Inferred<typeof committingSchema>;

/** Whether everything was taken back out, or something else held the repo so it couldn't be. */
export const unstagingSchema = z.enum(["unstaged", "busy"]);
export type Unstaging = Inferred<typeof unstagingSchema>;

export interface Checkpoints {
  readonly state: (top: FilePath) => Promise<Answer<CheckpointState>>;
  /** Those of `paths` with a change, a new or a removed file one; a folder, when anything in it has. */
  readonly changed: (
    top: FilePath,
    paths: readonly CheckpointPath[],
  ) => Promise<Answer<readonly CheckpointPath[]>>;
  /** What's changed under `paths` staged, removals too, but only what `may` says; nothing left staged unless it's `staged`. None changed: `nothing`, and nothing asked to be added. */
  readonly stage: (
    top: FilePath,
    paths: readonly CheckpointPath[],
    may: MayStage,
  ) => Promise<Answer<Staging>>;
  /** What's staged committed, no path named, if it still makes `tree`. */
  readonly commit: (
    top: FilePath,
    subject: CheckpointSubject,
    tree: StagedTree,
  ) => Promise<Answer<Committing>>;
  /** Everything staged taken back out, the files as they are. */
  readonly unstage: (top: FilePath) => Promise<Answer<Unstaging>>;
}
