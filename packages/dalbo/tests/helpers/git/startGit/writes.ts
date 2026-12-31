import { branchNameSchema, filePathSchema, fileTextSchema } from "dalbo-facts";
import type { ProcessOutput, ToolArg } from "#src/adapters/ports.ts";
import { out } from "#tests/helpers/git/scriptedGit.ts";
import {
  type Checkout,
  commitOf,
  fatal,
  filesAt,
  HEADS,
  inFolder,
  kept,
  left,
  nul,
  type Repo,
  type Word,
  written,
} from "./repo.ts";

/** What the git in memory changes: its folders, the branch each is on, what's staged, and a commit. */

type Verb = (repo: Repo, checkout: Checkout, words: readonly ToolArg[]) => ProcessOutput | null;

/** `worktree list --porcelain -z`: a record a folder, each ended by one more NUL. */
const listed = ({ checkouts }: Repo): ProcessOutput =>
  nul(
    [...checkouts.values()].map(({ folder, head, branch, mark }) =>
      [
        `worktree ${folder}`,
        `HEAD ${head}`,
        branch === null ? "detached" : `branch ${HEADS}${branch}`,
        ...(mark === null ? [] : [`locked ${mark}`.trim()]),
      ]
        .map((line) => `${line}\0`)
        .join(""),
    ),
  );

const unlocked = (repo: Repo, folder: ToolArg | undefined): ProcessOutput => {
  const tree = repo.checkouts.get(filePathSchema.parse(folder));
  if (tree === undefined || tree.mark === null) return fatal(`'${String(folder)}' is not locked`);
  left(repo, tree, { mark: null });
  return out("", 0, "");
};

const worktree: Verb = (repo, _checkout, [verb, ...words]) => {
  if (verb === "list") return listed(repo);
  if (verb === "unlock") return unlocked(repo, words[0]);
  const mark = words[0] === "--lock" ? (words[2] ?? null) : null;
  const [detach, folder, onto] = words.slice(mark === null ? 0 : 3);
  const head = commitOf(repo, onto);
  if (verb !== "add" || detach !== "--detach" || head === null) return null;
  const made: Checkout = {
    folder: filePathSchema.parse(folder),
    head,
    branch: null,
    mark,
    staged: new Map(),
  };
  left(repo, made, {});
  written(repo, made, head);
  return out("", 0, "");
};

const switched: Verb = (repo, checkout, words) => {
  const making = words[0] === "-c";
  const branch = branchNameSchema.parse(making ? words[1] : words[0]);
  const there = repo.branches.get(branch) ?? null;
  const head = making ? commitOf(repo, words[2]) : there;
  if (head === null || (making && there !== null)) return fatal(`can't switch to ${branch}`);
  written(repo, checkout, head);
  repo.branches.set(branch, head);
  left(repo, checkout, { branch, head });
  return out("", 0, "");
};

const added: Verb = (repo, checkout, words) => {
  const name = filePathSchema.parse(words[0]);
  const text = repo.held.get(inFolder(checkout, name));
  if (text === undefined) return fatal(`pathspec '${name}' did not match any files`);
  const staged = new Map([...checkout.staged, [name, fileTextSchema.parse(text)]]);
  left(repo, checkout, { staged });
  return out("", 0, "");
};

const committed: Verb = (repo, checkout) => {
  if (checkout.staged.size === 0) return out("nothing to commit, working tree clean", 1, "");
  const files = new Map([...filesAt(repo, checkout.head), ...checkout.staged]);
  const head = kept(repo, { parent: checkout.head, files });
  if (checkout.branch !== null) repo.branches.set(checkout.branch, head);
  left(repo, checkout, { head, staged: new Map() });
  return out("", 0, "");
};

export const WRITES: ReadonlyMap<Word, Verb> = new Map([
  ["worktree", worktree],
  ["switch", switched],
  ["add", added],
  ["commit", committed],
]);
