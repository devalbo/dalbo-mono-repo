import { type Commit, type FilePath, filePathSchema } from "dalbo-facts";
import { CommitUnknownError, type History, inByteOrder } from "dalbo-version-control";
import { type Printed, printedBy, type Runner } from "#src/runner.ts";
import { textsIn } from "./batch.ts";
import { commitHere } from "./commitAt.ts";

/** Files as they stand at a commit, nothing checked out (slice-012f, answer 8). Paths are the repo's, from its top. */

/** Thrown for a commit that isn't here, before anything is asked of it. */
const knownIn = async (runner: Runner, cwd: FilePath, commit: Commit): Promise<void> => {
  const known = await commitHere(runner, cwd, commit);
  // fails loudly: the contract's own word for a commit that isn't here
  if (known === null) throw new CommitUnknownError(commit);
};

export const textsAt =
  (runner: Runner): History["textsAt"] =>
  async (cwd, commit, paths) => {
    await knownIn(runner, cwd, commit);
    const texts = await textsIn(runner)(cwd, commit, paths);
    return texts;
  };

/** A file's line of `ls-tree`: its mode, that it's a file's text, its hash, and its name. A folder's says `tree`, and a repo's inside this one `commit`. */
const FILE = /^\d+ blob [0-9a-f]+\t(?<name>[\s\S]+)$/u;
/** The files of what `ls-tree -z` printed, by their names from the top. */
export const filesListed = (said: Printed): readonly FilePath[] =>
  said
    .split("\0")
    .flatMap((line) => FILE.exec(line)?.groups?.name ?? [])
    .map((name) => filePathSchema.parse(name));

const LIST = ["ls-tree", "-r", "-z", "--full-tree"];
export const filesAt =
  (runner: Runner): History["filesAt"] =>
  async (cwd, commit, folder) => {
    await knownIn(runner, cwd, commit);
    const { args, result } = await runner.run(cwd, null, [...LIST, commit, "--", folder]);
    const paths = inByteOrder(filesListed(printedBy(args, result)));
    const texts = await textsIn(runner)(cwd, commit, paths);
    return paths.map((path, at) => {
      const text = texts[at] ?? null;
      // can't happen: git had just listed it at that commit
      if (text === null) throw new Error(`git cat-file: no blob for ${path}`);
      return { path, text };
    });
  };
