import type { BranchName } from "../../../src/facts/kinds/brands.ts";
import type { FileText } from "../../../src/facts/basics/paths.ts";
import type {
  ChangedFile,
  CheckpointSubject,
  GitWords,
} from "../../../src/commits/checkpoint.contract.ts";

/** A commit as a test reads it: its subject, and every file it holds with its text. */
export interface CommitMade {
  readonly subject: CheckpointSubject;
  readonly files: ReadonlyMap<ChangedFile, FileText>;
}

/**
 * slice-033b's contract for the tests: what drives a git by hand, and reads it. The stand-in, a process, and the fake
 * in memory both give one, so G-SAME is one set of cases over the two. A name is from the repo's top.
 */
export interface GitByHand {
  /** Null, no branch checked out. */
  readonly branch: (name: BranchName | null) => Promise<void>;
  readonly merging: (yes: boolean) => Promise<void>;
  /** A file in the folder, written; null, removed. Nothing is staged by it. */
  readonly file: (name: ChangedFile, text: FileText | null) => Promise<void>;
  /** That file staged as it is now, as another person's `git add` would. */
  readonly stage: (name: ChangedFile) => Promise<void>;
  /** Whether another git holds the index. */
  readonly busy: (yes: boolean) => Promise<void>;
  /** A hook that refuses each commit with these words; null, none does. */
  readonly refusing: (words: GitWords | null) => Promise<void>;
  /** Run once, between the staging and the next commit's look at the tree. */
  readonly beforeCommit: (run: () => Promise<void>) => Promise<void>;
  /** In byte order. */
  readonly staged: () => Promise<readonly ChangedFile[]>;
  /** The first made, first. */
  readonly commits: () => Promise<readonly CommitMade[]>;
}
