import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type Blob,
  blobSchema,
  type BranchName,
  branchNameSchema,
  type Commit,
  commitSchema,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
  type SliceId,
} from "dalbo-facts";
import type { PartOfWorkflow } from "../../workspace/workflows.contract.ts";

/**
 * Goes in `packages/dalbo/src/adapters/ports/`.
 *
 * What the acts ask of git, and the file that answers in a scenario.
 */

// ---- Between two heads

/**
 * What git makes of a merge, made again: `not-made` where it has three parents or more, or git can't, as for two
 * histories with nothing in common (exit 128; `b3e7f394` is one). That's an answer, not git failing.
 */
export const madeAgainSchema = z.enum(["same", "differs", "conflict", "not-made"]);
export type MadeAgain = Inferred<typeof madeAgainSchema>;
/** A first-parent commit as git has it: its parents, and what it changed against the first, by the repo's path. */
export const firstParentSchema = z.strictObject({
  commit: commitSchema,
  parents: z.array(commitSchema),
  files: z.array(filePathSchema),
});
export type FirstParent = Inferred<typeof firstParentSchema>;
/**
 * A hand-off's target: the branch its slice began on; or `main`, once that one's head is in `main`, or it isn't there,
 * or the slice was never started (cl-rp1/295#1).
 */
export type TargetOf = (beganOn: BranchName | null, inMainOrGone: boolean) => BranchName;

/**
 * The branches a part may be handed off from: the slice's own, as its start recorded it; and `<slice>.<purpose>`, where
 * its workflow gives the part one (`fromBranch`). Never `main`. The commit checked out must be the head of one, the branch
 * checked out or not, since a builder frees its branch first (cl-ops1/287#1). Null for a slice whose start wasn't
 * recorded: any branch checked out but `main`.
 */
export type BranchesOf = (
  slice: SliceId,
  part: PartOfWorkflow,
  recorded: BranchName | null,
) => readonly BranchName[] | null;

/** A first-parent commit after the head signed off, oldest first. */
export const commitBetweenSchema = z.strictObject({
  commit: commitSchema,
  /**
   * `clean-merge-of-target`: two parents, the second in the target's history, and made again `same`.
   * `merge-of-another`: two parents, the second not in it. `changed-merge`: every other merge.
   * `record-alone`: a commit of one parent that changed the slice's own plan and nothing else, its `AgreedText` the
   * same before and after.
   */
  is: z.enum([
    "clean-merge-of-target",
    "changed-merge",
    "merge-of-another",
    "record-alone",
    "commit",
  ]),
  /** What it changed against its first parent, by the repo's path; empty for a clean merge. */
  files: z.array(filePathSchema),
});
export type CommitBetween = Inferred<typeof commitBetweenSchema>;
/**
 * A slice's own plans: the file its start recorded, and each `.md` handed off as its design, implementation or
 * verification. No contract, and no other slice's.
 */
export type PlansOf = (
  recorded: FilePath | null,
  handedOff: readonly FilePath[],
) => readonly FilePath[];
/** Whether a commit is `record-alone`. A plan that wasn't there before, or isn't after, has no text to be the same. */
export type RecordAlone = (
  commit: FirstParent,
  plans: readonly FilePath[],
  texts: ReadonlyMap<
    FilePath,
    { readonly before: FileText | null; readonly after: FileText | null }
  >,
) => boolean;
/**
 * Pure: `inTarget`, whether a commit is in the target's history; `madeAgain`, asked for each merge of two from it;
 * `recordAlone`, the commits that are.
 */
export type BetweenOf = (
  commits: readonly FirstParent[],
  inTarget: (commit: Commit) => boolean,
  madeAgain: ReadonlyMap<Commit, MadeAgain>,
  recordAlone: ReadonlySet<Commit>,
) => readonly CommitBetween[];
export const carriesSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("same-head") }),
  z.strictObject({ is: z.literal("carries"), over: z.array(commitSchema).min(1) }),
  z.strictObject({ is: z.literal("sign-again"), new: z.array(commitSchema).min(1) }),
  z.strictObject({ is: z.literal("not-in-its-history") }),
]);
/** A sign-off carries over clean merges and `record-alone` commits, and over nothing else (cl-vk7/329#1). */
export type SignOffCarries = (
  between: readonly CommitBetween[] | null,
) => Inferred<typeof carriesSchema>;
/** A check that passed carries over `record-alone` commits only: a merge brings code it never ran on (cl-vk7/329#3). */
export type CheckCarries = (
  between: readonly CommitBetween[] | null,
) => Inferred<typeof carriesSchema>;

// ---- The ports

/**
 * Added to `Code`. `head`, `hasUncommitted` and `hashOf` are there already, and are used as they are. Nothing here
 * changes a branch, the working copy or the repo's objects.
 */
export interface CodeOfActs {
  /** The branch checked out where `cwd` is; null when it's at a commit alone. */
  readonly branchOut: (cwd: FilePath) => Promise<BranchName | null>;
  /** What a hash names in this repo. */
  readonly named: (cwd: FilePath, hash: Commit | Blob) => Promise<"commit" | "blob" | "neither">;
  /** The text of a blob git has; null when it hasn't, as for a file never committed. */
  readonly textOf: (cwd: FilePath, blob: Blob) => Promise<FileText | null>;
  readonly follows: (cwd: FilePath, later: Commit, earlier: Commit) => Promise<boolean>;
  /** The first-parent commits after `from`, up to `to`, oldest first; null when `from` isn't in `to`'s history. */
  readonly firstParents: (
    cwd: FilePath,
    from: Commit,
    to: Commit,
  ) => Promise<readonly FirstParent[] | null>;
  /**
   * A merge made again by `git merge-tree --write-tree`, with `GIT_OBJECT_DIRECTORY` a new temporary folder and
   * `GIT_ALTERNATE_OBJECT_DIRECTORIES` the repo's own, so what it writes is thrown away (cl-rp1/294#9). `Processes.run`
   * takes those two for it. A question of its own, so a check by hand can ask it of every merge (cl-rv1/376#2).
   */
  readonly madeAgain: (cwd: FilePath, merge: Commit) => Promise<MadeAgain>;
  /** A file's text at a commit; null when it isn't there. */
  readonly textAt: (cwd: FilePath, commit: Commit, path: FilePath) => Promise<FileText | null>;
  /**
   * The branches whose head is in `into`'s history, by `git for-each-ref --merged`: asked once for each target, never
   * once a slice (cl-vk7/329#6). One with no commit of its own is among them; whether it's begun is `sliceStart`'s.
   */
  readonly branchesIn: (cwd: FilePath, into: BranchName) => Promise<readonly BranchName[]>;
}

// ---- A scenario's git

/**
 * `<TEST_DALBO_STORE_DIR>.code.json`, beside the folder `filesAt` reads: the whole of what git answers in a
 * scenario. Read only with `TEST_DALBO_STORE_DIR` set. A step writes it, and one not of this shape stops the command.
 */
export const codeFileSchema = z.strictObject({
  /** The commit checked out, and the branch. */
  head: commitSchema,
  branch: branchNameSchema.nullable(),
  uncommitted: z.boolean(),
  commits: z.record(
    commitSchema,
    z.strictObject({
      parents: z.array(commitSchema),
      /** What it changed against its first parent, each with its blob after; null where it's gone. */
      files: z.record(filePathSchema, blobSchema.nullable()),
      /** Null for a commit that's no merge. */
      madeAgain: madeAgainSchema.nullable(),
    }),
  ),
  /** Each branch's head. What a branch holds, and a file's text at a commit, are worked out from the parents. */
  branches: z.record(branchNameSchema, commitSchema),
  /**
   * Where no commit on `records` here names `config.json`, it has the workflows dalbo ships. One that has it as null
   * is a `records` without the file (cl-rv1/383#2).
   */
  blobs: z.record(blobSchema, fileTextSchema),
});
export type CodeFile = Inferred<typeof codeFileSchema>;
/**
 * A text's blob hash, worked out as git does, SHA-1 of `blob <bytes>\0` and the text, by the web's own `crypto`: what
 * `hashOf` answers with under `TEST_DALBO_STORE_DIR`. A real repo's is git's own, since one may use SHA-256.
 */
export type BlobHashOf = (text: FileText) => Promise<Blob>;
