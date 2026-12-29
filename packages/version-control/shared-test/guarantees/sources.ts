import type { comesFromSchema, guaranteeSchema } from "dalbo-vitest-preset";
import type { z } from "zod";

/** Where version control's guarantees come from: git's own manual, each of its words once (slice-066, "What it rests on"). */

type From = z.input<typeof comesFromSchema>;
type Row = z.input<typeof guaranteeSchema>;
/** Several, each by its name after `versions/`. */
export type Rows = Readonly<Record<Row["inFull"], Row>>;

const git = (says: Row["inFull"], where: Row["inFull"]): From => ({
  is: "tool",
  tool: "git",
  version: "2.50.1",
  says,
  where: `git help ${where}`,
});

export const GIT = {
  filesOnce: git(
    "When only filenames are shown, suppress duplicates that may come from having multiple stages during a merge",
    "ls-files, --deduplicate",
  ),
  everyNewFile: git(
    "Also shows individual files in untracked directories.",
    "status, --untracked-files=all",
  ),
  stableStatus: git(
    "will remain stable across Git versions and regardless of user configuration",
    "status, --porcelain",
  ),
  bothNames: git(
    "Turn off rename detection, even when the configuration file gives the default to do so.",
    "diff, --no-renames",
  ),
  changedLines: git(
    "Generate diffs with <n> lines of context instead of the usual three.",
    "diff, --unified",
  ),
  onNoBranch: git(
    "Git also allows you to check out an arbitrary commit that isn’t necessarily the tip of any particular branch.",
    "glossary, detached HEAD",
  ),
  stoppedFiles: git(
    "this is usually useful only for HEAD, FETCH_HEAD, ORIG_HEAD, MERGE_HEAD, REBASE_HEAD, REVERT_HEAD, CHERRY_PICK_HEAD, BISECT_HEAD and AUTO_MERGE",
    "revisions, 1: a merge, a revert and a pick that have stopped each have theirs",
  ),
  packedAway: git(
    "records the same information as refs/heads/, refs/tags/, and friends record in a more efficient way.",
    "repository-layout, packed-refs",
  ),
  asWritten: git(
    "Wildcards in the pattern such as * or ? are treated as literal characters.",
    "glossary, pathspec, literal",
  ),
  firstCommits: git("--max-parents=0 gives all root commits", "rev-list, --max-parents"),
  cutShort: git(
    'When the repository is shallow print "true", otherwise "false".',
    "rev-parse, --is-shallow-repository",
  ),
  refByItsName: git(
    "If you happen to have both heads/master and tags/master, you can explicitly say heads/master to tell Git which one you mean.",
    "revisions, <refname>",
  ),
  firstParents: git(
    "When finding commits to include, follow only the first parent commit upon seeing a merge commit.",
    "log, --first-parent",
  ),
  commonAncestor: git(
    "git merge-base finds the best common ancestor(s) between two commits to use in a three-way merge.",
    "merge-base",
  ),
  allItSays: git("raw body (unwrapped subject and body)", "log, %B"),
  neverReplaced: git(
    "It is possible to disable the use of replacement references for any command using the --no-replace-objects option just after git.",
    "replace",
  ),
  inOrder: git(
    "print information about them in the same order as they have been read",
    "cat-file, --batch",
  ),
  occurrences: git(
    "Look for differences that change the number of occurrences of the specified <string> (i.e. addition/deletion) in a file.",
    "log, -S",
  ),
  threeStages: git(
    "one from tree O in stage 1, A in stage 2, and B in stage 3",
    "ls-files, of an unmerged path",
  ),
  conflictsLeft: git(
    "The exit value of this program is negative on error, and the number of conflicts otherwise",
    "merge-file",
  ),
  marks: git(
    "Specify the style in which conflicted hunks are written out to working tree files upon merge.",
    "config, merge.conflictStyle",
  ),
  newFolder: git(
    "The new worktree is linked to the current repository, sharing everything except per-worktree files such as HEAD, index, etc.",
    "worktree, add",
  ),
  onlyTried: git(
    "does not read from or write to either the working tree or index",
    "merge-tree",
  ),
  noLock: git("Do not perform optional operations that require locks.", "git, --no-optional-locks"),
};

const principle = (named: Row["inFull"]): From => ({ is: "principle", named });
/** By each one's name in `docs/guide/software-principles.md`, its number left out. */
export const PRINCIPLES = {
  failLoudly: principle("Fail loudly on the unexpected"),
  faultsShown: principle("Tolerate faults, and show them"),
  commandsApart: principle("Layered and composable"),
};
