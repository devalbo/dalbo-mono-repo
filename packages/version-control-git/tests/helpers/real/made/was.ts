import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { join, relative, sep } from "node:path";
import { ownFile, type Repo } from "#tests/helpers/real/repo.ts";
import type { StepWord } from "#tests/helpers/real/words.ts";

/** A repo as it is at one moment, to be held to later (slice-066). */

export interface Was {
  /** Each file's bytes and the time it was written, by its name from the top. */
  readonly files: ReadonlyMap<StepWord, StepWord>;
  /** What's put forward to be committed, and git's own list of it, to the byte. */
  readonly forward: readonly StepWord[];
  /** Each branch and tag, where the folder is, and what's stopped there. */
  readonly branches: readonly StepWord[];
  /** Every commit that's kept, on a branch or not. */
  readonly commits: readonly StepWord[];
}

const OWN = ".git";
const filesUnder = ({ folder }: Repo): readonly StepWord[] =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)))
    .filter((name) => name.split(sep)[0] !== OWN)
    .toSorted();

export const filesOf = (repo: Repo): Was["files"] =>
  new Map(
    filesUnder(repo).map((name) => {
      const at = join(repo.folder, name);
      const { mtimeNs } = statSync(at, { bigint: true });
      return [name, `${readFileSync(at, "hex")} ${String(mtimeNs)}`];
    }),
  );

/** A file of git's own, or that it isn't there. */
const ownText = async (repo: Repo, name: StepWord): Promise<StepWord> => {
  const at = await ownFile(repo, name);
  return existsSync(at) ? `${name}: ${readFileSync(at, "hex")}` : `${name}: none`;
};
const STOPPED = ["HEAD", "MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD"];
const COMMITS = ["cat-file", "--batch-all-objects", "--batch-check=%(objecttype) %(objectname)"];

/** Looked at with nothing written. */
export const asItIs = async (repo: Repo): Promise<Was> => {
  const [list, bytes, refs, objects, ...stopped] = await Promise.all([
    repo.git("--no-optional-locks", "ls-files", "--stage"),
    ownText(repo, "index"),
    repo.git("for-each-ref", "--format=%(refname) %(objectname)"),
    repo.git(...COMMITS),
    ...STOPPED.map((name) => ownText(repo, name)),
  ]);
  return {
    files: filesOf(repo),
    forward: [list, bytes],
    branches: [refs, ...stopped],
    commits: objects.split("\n").filter((line) => line.startsWith("commit ")),
  };
};

/** Long before anything here was made. */
const LONG_AGO = new Date("2025-06-01T12:00:00.000Z");
/** Each file written again with the same words, so its time is another and nothing else is. */
export const writtenAgain = (repo: Repo): void => {
  for (const name of filesUnder(repo)) {
    const at = join(repo.folder, name);
    writeFileSync(at, readFileSync(at));
    utimesSync(at, LONG_AGO, LONG_AGO);
  }
};
