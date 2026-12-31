import { type BranchName, branchNameSchema, type Commit, type FilePath } from "dalbo-facts";
import { ROOT_COMMIT } from "dalbo-facts/shared-test";
import {
  type ProcessOutput,
  type Processes,
  type ToolArg,
  toolArgSchema,
  type ToolInput,
} from "#src/adapters/ports.ts";
import { noProcesses, out } from "#tests/helpers/git/scriptedGit.ts";
import type { FilesHeld } from "#tests/helpers/sets/workspaceFiles.ts";
import { READS } from "./reads.ts";
import { fatal, filesAt, kept, type Repo, type Tree, type Word } from "./repo.ts";
import { WRITES } from "./writes.ts";

/**
 * A git in memory for a slice's start (slice-044): it takes git's words, as a person types them or dalbo runs them, and
 * keeps what they'd make, over the fake's files, so both ways are tried on the same one. Never real git. Words it isn't
 * told of throw, naming them. That real git does the same is seen once by hand.
 */
export interface StartGit extends Repo {
  readonly processes: Processes;
  /** Every program run, its words after it, in order. */
  readonly ran: readonly (readonly ToolArg[])[];
  /** The next program run whose words start so fails, having done nothing. */
  readonly failAt: (...words: readonly Word[]) => void;
  /** A commit more on a branch, with these files beside its parent's. */
  readonly grow: (branch: BranchName, files: Tree) => Commit;
}

const HOW_IT_READS = new Set<Word>(["--no-replace-objects", "--no-optional-locks"]);
const answered = (
  repo: Repo,
  cwd: FilePath,
  asked: readonly ToolArg[],
  input: ToolInput | null,
): ProcessOutput => {
  // How it reads, which changes nothing here: with no lock, and nothing put in another's place.
  const [verb, ...words] = asked.filter((word) => !HOW_IT_READS.has(word));
  const checkout = [...repo.checkouts.values()].find(
    ({ folder }) => cwd === folder || cwd.startsWith(`${folder}/`),
  );
  if (checkout === undefined) return fatal(`not a git repository: ${cwd}`);
  const answer =
    WRITES.get(verb ?? "")?.(repo, checkout, words) ??
    READS.get(verb ?? "")?.({ repo, checkout, words, input }) ??
    null;
  if (answer === null) {
    throw new Error(`the git in memory isn't told of: git ${[verb, ...words].join(" ")}`);
  }
  return answer;
};

export const startGit = (held: FilesHeld, top: FilePath, first: Tree): StartGit => {
  const main = branchNameSchema.parse("main");
  const repo: Repo = {
    held,
    commits: new Map([[ROOT_COMMIT, { parent: null, files: first }]]),
    branches: new Map([[main, ROOT_COMMIT]]),
    checkouts: new Map([
      [top, { folder: top, head: ROOT_COMMIT, branch: main, mark: null, staged: new Map() }],
    ]),
  };
  const ran: (readonly ToolArg[])[] = [];
  const failing: (readonly Word[])[] = [];
  const run: Processes["run"] = (tool, args, cwd, input) => {
    const words = [toolArgSchema.parse(tool), ...args];
    ran.push(words);
    const stop = failing.findIndex((given) => given.every((word, at) => words[at] === word));
    if (stop >= 0) {
      failing.splice(stop, 1);
      return Promise.resolve(out("", 1, "stopped here"));
    }
    return Promise.resolve(
      tool === "git" ? answered(repo, cwd, args, input ?? null) : out("", 0, ""),
    );
  };
  return {
    ...repo,
    processes: { ...noProcesses([]), run },
    ran,
    failAt: (...words) => {
      failing.push(words);
    },
    grow: (branch, files) => {
      const parent = repo.branches.get(branch) ?? ROOT_COMMIT;
      const all = new Map([...filesAt(repo, parent), ...files]);
      const commit = kept(repo, { parent, files: all });
      repo.branches.set(branch, commit);
      return commit;
    },
  };
};
