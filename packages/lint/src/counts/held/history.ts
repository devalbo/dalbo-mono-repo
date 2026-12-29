import { type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import {
  asked,
  type AskGit,
  commitAt,
  type FileText,
  fileTextSchema,
  type GitAnswer,
  type RepoPath,
  repoPathSchema,
} from "dalbo-limits";
import { type CantCompare, comparedWithSchema, type EverApproved } from "./listsHeld.contract.ts";

/**
 * What lists-held asks of git (slice-047d, Design 2): the commit to compare with, a file as it was there, and whether an approval has been in
 * a list before. Each as git has it, whatever a person's own git is set to.
 */

export type ComparedWith = Inferred<typeof comparedWithSchema>;
/** Why it can't say. */
export interface Cant {
  readonly is: "cant";
  readonly code: CantCompare;
  readonly why: ShownWords;
}
export const cant = (code: CantCompare, why: ShownWords): Cant => ({ is: "cant", code, why });
/** A commit's, and what it's called in what's said. */
export type Base =
  | { readonly is: "at"; readonly commit: ComparedWith; readonly of: ShownWords }
  | Cant;

const whyOf = (answer: Exclude<GitAnswer, { readonly kind: "printed" }>, none: ShownWords) =>
  answer.kind === "none" ? none : answer.why;

type Told = Extract<GitAnswer, { readonly kind: "printed" }>["text"];
/** `main`'s commit, or `origin/main`'s where `main` itself is what's checked out: what's landed there may not be pushed yet. */
const mainFor = (git: AskGit, head: Told): Base => {
  const main = commitAt(git, "refs/heads/main");
  if (main.kind !== "printed")
    return cant("NO_MAIN", whyOf(main, shownWords("there's no branch main here to compare with")));
  const itself = {
    is: "at",
    commit: comparedWithSchema.parse(main.text.trim()),
    of: shownWords("main"),
  } as const;
  if (main.text !== head) return itself;
  const origin = commitAt(git, "refs/remotes/origin/main");
  if (origin.kind === "failed") return cant("NO_MAIN", origin.why);
  return origin.kind === "none"
    ? itself
    : {
        is: "at",
        commit: comparedWithSchema.parse(origin.text.trim()),
        of: shownWords("origin/main"),
      };
};

/** Where what's checked out left `main`, with what's being merged taken as merged. **`main` goes first:** git answers for its first against a merge of the rest. */
const leftAt = (git: AskGit, main: Extract<Base, { readonly is: "at" }>): Base => {
  const merging = commitAt(git, "MERGE_HEAD");
  if (merging.kind === "failed") return cant("NO_COMMON_COMMIT", merging.why);
  const alsoMerged = merging.kind === "printed" ? [merging.text.trim()] : [];
  const base = asked(git, "merge-base", main.commit, "HEAD", ...alsoMerged);
  return base.kind === "printed"
    ? { ...main, commit: comparedWithSchema.parse(base.text.trim()) }
    : cant(
        "NO_COMMON_COMMIT",
        whyOf(base, shownWords(`this branch and ${main.of} have no commit in common`)),
      );
};

/** The commit the lists are held to. */
export const baseOf = (git: AskGit): Base => {
  const shallow = asked(git, "rev-parse", "--is-shallow-repository");
  if (shallow.kind !== "printed" || shallow.text.trim() !== "false")
    return cant(
      "HISTORY_CUT_SHORT",
      shallow.kind === "failed"
        ? shallow.why
        : shownWords("this clone hasn't its whole history: git fetch --unshallow"),
    );
  const head = commitAt(git, "HEAD");
  if (head.kind !== "printed")
    return cant("NO_COMMON_COMMIT", whyOf(head, shownWords("HEAD has no commit")));
  const main = mainFor(git, head.text);
  return main.is === "at" ? leftAt(git, main) : main;
};

/** Those of `files` that are there at a commit; null where git couldn't say. */
export const filesAt = (
  git: AskGit,
  commit: ComparedWith,
  files: readonly RepoPath[],
): readonly RepoPath[] | null => {
  const listed = asked(
    git,
    "--no-replace-objects",
    "ls-tree",
    "-z",
    "--name-only",
    commit,
    "--",
    ...files,
  );
  return listed.kind === "printed"
    ? listed.text
        .split("\0")
        .filter((path) => path !== "")
        .map((path) => repoPathSchema.parse(path))
    : null;
};

/** A file as a commit has it; null where git couldn't say. */
export const textAt = (git: AskGit, commit: ComparedWith, file: RepoPath): FileText | null => {
  const text = asked(git, "--no-replace-objects", "cat-file", "blob", `${commit}:${file}`);
  return text.kind === "printed" ? fileTextSchema.parse(text.text) : null;
};

/** What an approval is looked for by: its time, or its text as JSON writes it, each `"` as `\"`. */
const soughtOf = (by: Parameters<EverApproved>[2]) =>
  typeof by === "string" ? JSON.stringify(by).slice(1, -1) : by.at;

/**
 * Whether a list has had an approval by then, on any side of the history and in what a merge itself brought. `-s`, since each patch would be
 * printed whole; the root's own files are looked in too, whatever `log.showRoot` says.
 */
export const everApprovedBy =
  (git: AskGit): EverApproved =>
  async (upTo, list, by) => {
    const found = await Promise.resolve(
      asked(
        git,
        "--no-replace-objects",
        "-c",
        "log.showRoot=true",
        "log",
        "-s",
        "--no-show-signature",
        "--format=%H",
        "--diff-merges=separate",
        "--full-history",
        `-S${soughtOf(by)}`,
        upTo,
        "--",
        list,
      ),
    );
    // fails loudly: an approval that couldn't be looked for is never taken as new.
    if (found.kind !== "printed")
      throw new Error(`git couldn't look for an approval in ${list}'s history`);
    return found.text.trim() !== "";
  };
