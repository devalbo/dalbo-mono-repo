import { type Commit, type FilePath, filePathSchema } from "dalbo-facts";
import { type CommitUnknown, type Failed, type History, inByteOrder } from "dalbo-version-control";
import { allOf, answered, onward } from "#src/answering.ts";
import type { Printed, Runner } from "#src/runner.ts";
import { noTextFor, textsIn } from "./batch.ts";
import { commitHere } from "./commitAt.ts";

/** Files as they stand at a commit, nothing checked out (slice-012f, answer 8). Paths are the repo's, from its top. */

/** Why nothing can be asked of a commit, looked at before anything is: it isn't here, or git can't say. Null for one that's here. */
const refusedAt = async (
  runner: Runner,
  cwd: FilePath,
  commit: Commit,
): Promise<Failed | CommitUnknown | null> => {
  const known = await commitHere(runner, cwd, commit);
  if (known.is === "failed") return known;
  return known.answer === null ? { is: "commit-unknown", commit } : null;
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
/** git says the same of a file that wasn't there and of one whose text the repo has lost, so where it has none for a path, its list is asked. */
export const textsAt =
  (runner: Runner): History["textsAt"] =>
  async (cwd, commit, paths) => {
    const refused = await refusedAt(runner, cwd, commit);
    if (refused !== null) return refused;
    const texts = await textsIn(runner)(cwd, commit, paths);
    if (texts.is === "failed" || !texts.answer.includes(null)) return texts;
    const listed = await runner.printed(cwd, null, [...LIST, commit]);
    return onward(listed, (said) => {
      const there = new Set(filesListed(said));
      const lost = paths.find((path, at) => texts.answer[at] === null && there.has(path));
      return lost === undefined ? texts : noTextFor(lost);
    });
  };

export const filesAt =
  (runner: Runner): History["filesAt"] =>
  async (cwd, commit, folder) => {
    const refused = await refusedAt(runner, cwd, commit);
    if (refused !== null) return refused;
    const listed = await runner.printed(cwd, null, [...LIST, commit, "--", folder]);
    if (listed.is === "failed") return listed;
    const paths = inByteOrder(filesListed(listed.answer));
    const texts = await textsIn(runner)(cwd, commit, paths);
    return onward(texts, (found) =>
      allOf(
        paths.map((path, at) => {
          const text = found[at] ?? null;
          return text === null ? noTextFor(path) : answered({ path, text });
        }),
      ),
    );
  };
