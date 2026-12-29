import { defaultBranded, shownWords } from "dalbo-brands";
import type { Inferred, ShownWords } from "dalbo-brands";
import { z } from "zod";
import { branchCommitSchema } from "./commitMessages.contract.ts";
import type { BranchCommit, CommitsOnBranch } from "./commitMessages.contract.ts";

/** The commits commit-messages reads (slice-023g, Design 3), asked of git through a port. */

/** One word given to git. */
export const gitWordSchema = defaultBranded("GitWord", z.string().min(1)).schema();
type WordGiven = z.input<typeof gitWordSchema>;
/** What git printed. */
export const gitPrintedSchema = defaultBranded("GitPrinted", z.string()).schema();
type GitPrinted = Inferred<typeof gitPrintedSchema>;

/** git's answer: what it printed; `none`, its exit 1, a ref that isn't there; or why it couldn't say. */
export type GitAnswer =
  | { readonly kind: "printed"; readonly text: GitPrinted }
  | { readonly kind: "none" }
  | { readonly kind: "failed"; readonly why: ShownWords };
export type AskGit = (words: readonly Inferred<typeof gitWordSchema>[]) => GitAnswer;

export const asked = (git: AskGit, ...words: readonly WordGiven[]): GitAnswer =>
  git(words.map((word) => gitWordSchema.parse(word)));
/** The commit a ref names. A ref's whole name, since a tag named `main` would be taken first. */
export const commitAt = (git: AskGit, ref: WordGiven): GitAnswer =>
  asked(git, "rev-parse", "--verify", "--quiet", `${ref}^{commit}`);

const unreadable = (why: ShownWords): ReturnType<CommitsOnBranch> => ({ kind: "unreadable", why });
const notSaid = (answer: Exclude<GitAnswer, { readonly kind: "printed" }>, none: ShownWords) =>
  unreadable(answer.kind === "none" ? none : answer.why);

/** Each commit of `git log -z`'s: its id, a line end, then its message, whole. No message can hold the NUL between them. */
const commitsIn = (text: GitPrinted): readonly BranchCommit[] =>
  text
    .split("\0")
    .filter((each) => each !== "")
    .map((each) => {
      const end = each.indexOf("\n");
      return branchCommitSchema.parse({
        commit: each.slice(0, end),
        message: each.slice(end + 1),
      });
    });

/**
 * Those `head` has and `base` hasn't, as they are, whatever a person's own git is set to: a `git replace` would be read in a
 * commit's place, `log.showSignature` prints among them, and `i18n.logOutputEncoding` can spoil the lot (cl-rv1/519#1).
 */
const between = (git: AskGit, base: GitPrinted, head: GitPrinted): ReturnType<CommitsOnBranch> => {
  const range = `${base.trim()}..${head.trim()}`;
  const log = asked(
    git,
    "--no-replace-objects",
    "log",
    "-z",
    "--no-show-signature",
    "--encoding=UTF-8",
    "--format=%H%n%B",
    range,
    "--",
  );
  return log.kind === "printed"
    ? { kind: "read", commits: commitsIn(log.text) }
    : notSaid(log, shownWords(`git log had nothing to say of ${range}`));
};

/** Why this clone's history can't be gone by; null where it's whole. */
const notWhole = (git: AskGit): ReturnType<CommitsOnBranch> | null => {
  const shallow = asked(git, "rev-parse", "--is-shallow-repository");
  if (shallow.kind !== "printed") return notSaid(shallow, shownWords("git gave no answer"));
  return shallow.text.trim() === "false"
    ? null
    : unreadable(shownWords("this clone hasn't its whole history: git fetch --unshallow"));
};

/** On `main` itself: those `origin/main` hasn't, or none where there's no such branch. */
const sinceOrigin = (git: AskGit, head: GitPrinted): ReturnType<CommitsOnBranch> => {
  const origin = commitAt(git, "refs/remotes/origin/main");
  if (origin.kind === "none") return { kind: "read", commits: [] };
  return origin.kind === "failed" ? unreadable(origin.why) : between(git, origin.text, head);
};

export const commitsOnBranch =
  (git: AskGit): CommitsOnBranch =>
  () => {
    const shallow = notWhole(git);
    if (shallow !== null) return shallow;
    const head = commitAt(git, "HEAD");
    if (head.kind !== "printed") return notSaid(head, shownWords("HEAD has no commit"));
    const main = commitAt(git, "refs/heads/main");
    if (main.kind !== "printed") {
      return notSaid(main, shownWords("there's no branch main here to compare with"));
    }
    return head.text === main.text
      ? sinceOrigin(git, head.text)
      : between(git, main.text, head.text);
  };
