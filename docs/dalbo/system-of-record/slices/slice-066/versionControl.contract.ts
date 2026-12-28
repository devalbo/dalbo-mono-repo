import type { Blob, BranchName, Commit, FilePath, FileText } from "dalbo-facts";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-066: version control asked through an interface, in dalbo's own words, with git behind it (devalbo, 2026-12-28: "the version control interface needs to become the "thing other code talks
 * to" and we need to put git behind it so it can't be imported willy nilly"). By cl-albo1, 2026-12-28. In `packages/version-control/src/`, a package that names no system and starts no program.
 *
 * **Six small interfaces, and each user takes only those it needs.** Four are there today and move as they are, their types with them: `Checkpoints` and `TriedMerges` (`commits/`), `StartLooks`,
 * and `Branches`, which is `sliceStart`, `branchesAt` and `startSlice` of `Code`; `StartLooks` without its `onLine` and `changed`, which are `beenAt` and `changed` here. The two below are new: they gather what `Code` has left and what each check asks git by itself.
 *
 * **It reads what's committed and what's in the folder, and says which.** A question that can't be answered throws `VersionControlFailed`, in the system's own words, and is never an empty answer.
 * What's no failure is said at each question. A check that goes on without an answer, as a report's commit, catches it where it asks. All of it is async.
 */

/** Thrown where the system failed, or isn't there. `message` has what was asked, its exit and its words, as today. */
export interface VersionControlFailed extends Error {
  readonly name: "VersionControlFailed";
}
/** Thrown by `filesAt` and `textsAt` alone, for a commit that isn't here, as in a clone that hasn't all of it. */
export interface CommitUnknown extends Error {
  readonly name: "CommitUnknown";
  readonly commit: Commit;
}

/** The folder worked in, as it is now. `cwd` is any folder in it. */
export interface WorkingFolder {
  /** Its top; null where `cwd` is in no checkout. */
  readonly top: (cwd: FilePath) => Promise<FilePath | null>;
  /** The commit it's at. */
  readonly at: (cwd: FilePath) => Promise<Commit>;
  /** The same, by reading the system's own files, with nothing started: for what's kept of each run. Null in no checkout, or where they can't be read; it never throws. */
  readonly atByFiles: (cwd: FilePath) => Promise<Commit | null>;
  /** Null: it's at a commit, on no branch. */
  readonly onBranch: (cwd: FilePath) => Promise<BranchName | null>;
  /** Each file kept or new, by its path from `cwd`, once each, one in conflict too; none that's ignored. One that's kept and gone from the disk is among them: who asks looks. */
  readonly files: (cwd: FilePath) => Promise<readonly FilePath[]>;
  /** Whether `path`, from the top, is kept there. */
  readonly keeps: (cwd: FilePath, path: FilePath) => Promise<boolean>;
  /** Each file that isn't as committed, a new one too, from the top. `within` none: everywhere. */
  readonly changed: (
    cwd: FilePath,
    asked: { readonly within: readonly FilePath[]; readonly but: readonly FilePath[] },
  ) => Promise<readonly FilePath[]>;
  /** Whether a merge is stopped half way, or one commit's change being put on another, or taken back. */
  readonly joining: (cwd: FilePath) => Promise<boolean>;
}

export const messageFreeTextSchema = defaultBranded("MessageFreeText", z.string()).schema();
/** A commit and all it says. */
export interface Said {
  readonly commit: Commit;
  readonly message: Inferred<typeof messageFreeTextSchema>;
}
/** A commit on a branch's own line, with what it says, and what it changed against the one before it there: a merge is one step, and all it brought. */
export interface Step extends Said {
  readonly parents: readonly Commit[];
  readonly files: readonly FilePath[];
}

/** What's committed. Nothing is checked out, and nothing is written. */
export interface History {
  /** The first commit there is: the same in every clone, so it names the repo. */
  readonly first: (cwd: FilePath) => Promise<Commit>;
  /** False in a clone that hasn't all of it: `said` would be short there, and not say so. */
  readonly isWhole: (cwd: FilePath) => Promise<boolean>;
  /** A branch's last commit, a tag of its name never taken for it; null where it isn't there. */
  readonly headOf: (cwd: FilePath, branch: BranchName) => Promise<Commit | null>;
  /** The same, as it was when last sent to or fetched from where it's shared. Nothing is fetched. */
  readonly sharedHeadOf: (cwd: FilePath, branch: BranchName) => Promise<Commit | null>;
  /** Whether `branch` has itself been at `commit`: by first parents, and never by what a merge brought. False where the branch isn't there. */
  readonly beenAt: (cwd: FilePath, branch: BranchName, commit: Commit) => Promise<boolean>;
  /** The last commit that `branch` and this folder's have both. */
  readonly partedFrom: (cwd: FilePath, branch: BranchName) => Promise<Commit>;
  /** What `to` has and `from` hasn't, newest first, whatever a person's own settings are. */
  readonly said: (cwd: FilePath, from: Commit, to: Commit) => Promise<readonly Said[]>;
  /** This folder's own line, newest first, from after `since`; null, from the first. */
  readonly steps: (cwd: FilePath, since: Commit | null) => Promise<readonly Step[]>;
  /** Whether `branch` has a file at `path`, from the top; false where the branch isn't there. */
  readonly has: (cwd: FilePath, branch: BranchName, path: FilePath) => Promise<boolean>;
  /** The hash `text` would have if it were kept. Nothing is written. */
  readonly hashOf: (cwd: FilePath, text: FileText) => Promise<Blob>;
  /** Files as they were at a commit, in the order asked, all by one question; null for each that wasn't there. */
  readonly textsAt: (
    cwd: FilePath,
    commit: Commit,
    paths: readonly FilePath[],
  ) => Promise<readonly (FileText | null)[]>;
  /** Every file in a folder at a commit, by path in byte order. */
  readonly filesAt: (
    cwd: FilePath,
    commit: Commit,
    folder: FilePath,
  ) => Promise<readonly { readonly path: FilePath; readonly text: FileText }[]>;
}

/** A line of a file, from 1. */
export const lineNumberSchema = defaultBranded("LineNumber", z.int().min(1)).schema();
/**
 * One file that isn't as it was, and the lines of it now that are new or beside one taken out. `all`: a new file, or one whose lines can't be told, as a picture's. A renamed file is one gone and
 * one new.
 */
export interface FileChanged {
  readonly path: FilePath;
  readonly lines: "all" | "gone" | readonly Inferred<typeof lineNumberSchema>[];
}
/** Since a commit, committed or not, new files with them: what `pnpm quick` goes by. */
export type ChangedSince = (cwd: FilePath, commit: Commit) => Promise<readonly FileChanged[]>;

/** What a check takes: these three, and none that writes. */
export interface ReadsVersions {
  readonly folder: WorkingFolder;
  readonly history: History;
  readonly changedSince: ChangedSince;
}

/**
 * How git's package is given a program to run, so that dalbo's timings and its tests' fakes stay as they are. `packages/version-control-git` has two entries: this one, over whatever runs it; and
 * `./node`, which runs git itself, for the checks. A test that uses either starts no git.
 */
export const programWordSchema = defaultBranded("ProgramWord", z.string()).schema();
export const programSaidSchema = defaultBranded("ProgramSaid", z.string()).schema();
export type StartsProgram = (
  words: readonly Inferred<typeof programWordSchema>[],
  cwd: FilePath,
  input: Inferred<typeof programSaidSchema> | null,
) => Promise<{
  readonly code: Inferred<typeof programExitSchema>;
  readonly stdout: Inferred<typeof programSaidSchema>;
  readonly stderr: Inferred<typeof programSaidSchema>;
}>;
export const programExitSchema = defaultBranded("ProgramExit", z.int()).schema();
