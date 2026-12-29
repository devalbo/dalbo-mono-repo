import {
  type Blob,
  type BranchName,
  type Commit,
  type FilePath,
  type FileText,
  repoIdSchema,
} from "dalbo-facts";
import { defaultBranded, type Inferred, type ShownWords, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-066: version control asked through an interface, in dalbo's own words, with git behind it (devalbo, 2026-12-28: "the version control interface needs to become the "thing other code talks
 * to" and we need to put git behind it so it can't be imported willy nilly"). By cl-albo1, 2026-12-28. In `packages/version-control/src/`, a package that names no system and starts no program.
 *
 * **Eight small interfaces, and each user takes only those it needs.** Four are there today and move as they are, their types with them: `Checkpoints` and `TriedMerges` (`commits/`), `StartLooks`,
 * and `Branches`, which is `sliceStart`, `branchesAt` and `startSlice` of `Code`; `StartLooks` without its `onLine` and `changed`, which are `beenAt` and `changed` here. The four below are new: `WorkingFolder` and `History` gather what `Code` has left and what each check asks git by itself, in words true of git, Fossil and Jujutsu; `Depths` is what git alone answers; and `Conflicts` is `pnpm imports:by-name`'s.
 *
 * **It reads what's committed and what's in the folder, and says which.** A question that can't be answered throws `VersionControlFailedError`, in the system's own words, and is never an empty answer.
 * What's no failure is said at each question. A check that goes on without an answer, as a report's commit, catches it where it asks. All of it is async.
 */

/** Thrown where the system failed, or isn't there. `message` has what was asked, its exit and its words, as today. */
export interface VersionControlFailed extends Error {
  readonly name: "VersionControlFailedError";
}
/** Thrown by `filesAt` and `textsAt` alone, for a commit that isn't here, as in a clone that hasn't all of it. */
export interface CommitUnknown extends Error {
  readonly name: "CommitUnknownError";
  readonly commit: Commit;
}

/** A branch by its name; or in words alone, where the system allows a name that `BranchName` doesn't, as `feat/x#1`: it can be shown, and nothing asked of it. */
export type OnBranch =
  | { readonly is: "named"; readonly branch: BranchName }
  | { readonly is: "in-words"; readonly words: ShownWords };

/** Which files that aren't as committed are asked for: each path from the top, as it's written and never a pattern. */
export interface ChangedAsked {
  /** None: everywhere. */
  readonly within: readonly FilePath[];
  readonly but: readonly FilePath[];
  /** Those it's told to ignore as well. */
  readonly ignoredToo: boolean;
}

/** The folder worked in, as it is now. `cwd` is any folder in it. */
export interface WorkingFolder {
  /** Its top; null where `cwd` is in no checkout. */
  readonly top: (cwd: FilePath) => Promise<FilePath | null>;
  /** The last commit recorded that it's on, without what's in the folder now. */
  readonly at: (cwd: FilePath) => Promise<Commit>;
  /** Null: on no branch, which is an ordinary answer, and in some systems the usual one. */
  readonly onBranch: (cwd: FilePath) => Promise<OnBranch | null>;
  /** Each file kept or new, by its path from `cwd`, once each, one in conflict too; none that's ignored. One that's kept and gone from the disk is among them: who asks looks. */
  readonly files: (cwd: FilePath) => Promise<readonly FilePath[]>;
  /** Whether `path`, from the top, is kept there. */
  readonly keeps: (cwd: FilePath, path: FilePath) => Promise<boolean>;
  /** Each file that isn't as committed, a new one too, whatever a person's own settings; one that was moved is both its names. `within`, `but` and the answer are all from the top, each path as it's written and never a pattern. `within` none: everywhere. `ignoredToo`: those it's told to ignore as well, which are never as committed. */
  readonly changed: (cwd: FilePath, asked: ChangedAsked) => Promise<readonly FilePath[]>;
  /** Whether a merge, a pick or a revert has stopped half way here. A rebase that has stopped isn't asked about by itself: only where it leaves one of those. */
  readonly unsettled: (cwd: FilePath) => Promise<boolean>;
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

/**
 * The system a repo is in, by its name: to be shown or kept, **and never decided by** (devalbo, 2026-12-29T16:04:40.205Z). An object, so that the compiler
 * refuses `=== "git"`, a `switch` and a lookup by it. Whoever wants to do one thing for one system and another for the rest is missing a question here.
 */
export const systemNameSchema = z.strictObject({ shown: shownWordsSchema });
/** Which repo it is: the system, and the ID it came by in its own way. The same in each of its clones and folders, and no other repo's. */
export const repoIdentitySchema = z.strictObject({ system: systemNameSchema, own: repoIdSchema });
export type RepoIdentity = Inferred<typeof repoIdentitySchema>;

/** What's committed. Nothing is checked out, and no file, branch or recorded commit is changed; what a system notes of its own looking is its own affair. */
export interface History {
  /**
   * Which repo this is (devalbo, 2026-12-29: "the version control interface should abstract away the "which repo this is", rather than raw git"). **The same in every whole clone, and in each
   * worktree whose branch began where `main` did.** By git's package today it's another in a clone cut short, by `isWhole`; in a worktree whose branch has a beginning of its own; and once an older history is merged in (item 400). It never
   * changes while a command runs, so whoever has asked may keep the answer.
   */
  readonly whichRepo: (cwd: FilePath) => Promise<RepoIdentity>;
  /** False in a clone that hasn't all of it: `said` would be short there, and not say so. */
  readonly isWhole: (cwd: FilePath) => Promise<boolean>;
  /** A branch's last commit, a tag of its name never taken for it; null where it isn't there. Where a system lets a branch have two, it throws, and never picks. */
  readonly headOf: (cwd: FilePath, branch: BranchName) => Promise<Commit | null>;
  /** The same, as it was when last sent to or fetched from where it's shared. Nothing is fetched. */
  readonly sharedHeadOf: (cwd: FilePath, branch: BranchName) => Promise<Commit | null>;
  /** Whether `branch` has itself been at `commit`: by first parents, and never by what a merge brought. False where the branch isn't there. */
  readonly beenAt: (cwd: FilePath, branch: BranchName, commit: Commit) => Promise<boolean>;
  /** The last commit that `branch` and this folder's have both. */
  readonly partedFrom: (cwd: FilePath, branch: BranchName) => Promise<Commit>;
  /** The last commit that `from` and this folder's have both, with what's being merged here taken as merged; null where they have none. */
  readonly leftAt: (cwd: FilePath, from: Commit) => Promise<Commit | null>;
  /** What `to` has and `from` hasn't, newest first, whatever a person's own settings are. */
  readonly said: (cwd: FilePath, from: Commit, to: Commit) => Promise<readonly Said[]>;
  /** This folder's own line, newest first, from after `since`; null, from the first. */
  readonly steps: (cwd: FilePath, since: Commit | null) => Promise<readonly Step[]>;
  /** Whether `branch` has a file at `path`, from the top; false where the branch isn't there. */
  readonly has: (cwd: FilePath, branch: BranchName, path: FilePath) => Promise<boolean>;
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

/** Words that may have been in a file, at any commit up to one. */
export interface EverHeldAsked {
  readonly upTo: Commit;
  readonly path: FilePath;
  readonly words: FileText;
}

/** What git alone answers, or answers in a way of its own. It's handed to whoever needs it, and a system that hasn't it hands none. */
export interface Depths {
  /** `WorkingFolder`'s `at`, by reading the system's own files, with nothing started: for what's kept of each run. Null in no checkout, or where they can't be read; it never throws. */
  readonly atByFiles: (cwd: FilePath) => Promise<Commit | null>;
  /** Whether any commit up to `upTo`, on any side of a merge and in what a merge itself brought, put `words` into the file or took them out. */
  readonly everHeld: (cwd: FilePath, asked: EverHeldAsked) => Promise<boolean>;
  /** The hash `text` would have if it were kept. Nothing is written. */
  readonly hashOf: (cwd: FilePath, text: FileText) => Promise<Blob>;
}

/** A line of a file, from 1. */
export const lineNumberSchema = defaultBranded("ChangedLineNumber", z.int().min(1)).schema();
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

/** A file as one side has it: a side may have moved it. */
export interface OnOneSide {
  readonly path: FilePath;
  readonly text: FileText;
}
/** The three a merge is made from: as it was before the sides parted, this folder's, and what's being merged. */
type Version = "base" | "ours" | "theirs";
/** A file the two sides both changed: as it was before they parted, and as each has it. `versions` null: one of the three hasn't it, so there's nothing to merge by line. */
export interface InConflict {
  readonly file: FilePath;
  readonly versions: Readonly<Record<Version, OnOneSide>> | null;
}
/** Texts merged a line at a time. `text` has the marks of each conflict that's left. */
export type MergedByLine =
  | { readonly is: "settled"; readonly text: FileText }
  | { readonly is: "still-in-conflict"; readonly text: FileText };
/** A merge that has stopped, for the one program that settles some of it. No check takes this. Every path is from the top, as it's written and never a pattern. */
export interface Conflicts {
  /** Each file in conflict; null where no merge is stopped. */
  readonly inConflict: (cwd: FilePath) => Promise<readonly InConflict[] | null>;
  /** The marks are laid out as a merge stopped in `cwd` has them, by that repo's settings. What names the sides there is the system's, so whoever compares the two leaves the names out. */
  readonly mergedByLine: (
    cwd: FilePath,
    texts: Readonly<Record<Version, FileText>>,
  ) => Promise<MergedByLine>;
  /** The file, as it is in the folder now, said to be settled. **The one thing here that writes.** */
  readonly settled: (cwd: FilePath, file: FilePath) => Promise<void>;
}

/** What a check takes: these three, and none that writes. */
export interface ReadsVersions {
  readonly folder: WorkingFolder;
  readonly history: History;
  readonly changedSince: ChangedSince;
}

/**
 * How git's package is given a program to run, so that dalbo's timings and its tests' fakes stay as they are. `packages/version-control-git` has two entries: this one, over whatever runs it; and
 * `./node`, which runs git itself, for the checks. A test that uses either starts no git. **Neither ends a program that's slow:** none is today, and no reason for a limit has come up.
 */
export const programWordSchema = defaultBranded("ProgramWord", z.string()).schema();
export const programSaidSchema = defaultBranded("ProgramSaid", z.string()).schema();
/** **Whoever gives it has the program speak English,** as `LC_ALL=C` does: that a folder is in no checkout, git says by its words alone. */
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
