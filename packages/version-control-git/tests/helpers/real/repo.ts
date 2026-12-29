import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { type Commit, commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { programSaidSchema, programWordSchema, type StartsProgram } from "dalbo-version-control";
import type { Place } from "./place.ts";
import type { StepWord } from "./words.ts";

/** A repo as a person makes one, by git's own commands, and never by what's tested (slice-066, Design 12). */

type Ended = Awaited<ReturnType<StartsProgram>>;
export interface Repo {
  readonly place: Place;
  readonly folder: FilePath;
  /** How a command of git's ended there, each a minute after the last. */
  readonly tries: (words: readonly StepWord[], input?: StepWord) => Promise<Ended>;
  /** The same, which has to end well, and what it printed, trimmed. */
  readonly git: (...words: readonly StepWord[]) => Promise<StepWord>;
}

const ENDED_WELL = 0;
/** What a command printed that had to end well. */
const printedOf = (words: readonly StepWord[], { code, stdout, stderr }: Ended): StepWord => {
  if (code !== ENDED_WELL) throw new Error(`git ${words.join(" ")}: ${stderr}${stdout}`);
  return stdout.trim();
};

/** Whatever's in a folder of the place, a repo's or not. */
export const repoIn = (place: Place, folder: FilePath): Repo => {
  const tries: Repo["tries"] = (words, input) =>
    place.startsWith(place.nextMinute())(
      ["git", ...words].map((word) => programWordSchema.parse(word)),
      folder,
      programSaidSchema.parse(input ?? ""),
    );
  return {
    place,
    folder,
    tries,
    git: async (...words) => {
      const ended = await tries(words);
      return printedOf(words, ended);
    },
  };
};
export const folderCalled = (place: Place, name: StepWord): FilePath =>
  filePathSchema.parse(join(place.root, name));

/** A folder that's in no repo. */
export const plainFolder = (place: Place, name: StepWord): Repo => {
  const folder = folderCalled(place, name);
  mkdirSync(folder);
  return repoIn(place, folder);
};
/** A new repo, with no commit yet. */
export const newRepoOn = async (place: Place, name: StepWord, branch: StepWord): Promise<Repo> => {
  const repo = plainFolder(place, name);
  await repo.git("init", "--quiet", `--initial-branch=${branch}`);
  return repo;
};

export const newRepo = (place: Place, name: StepWord): Promise<Repo> =>
  newRepoOn(place, name, "main");

/** A setting of the person's, for every repo of the place. */
export const personSets = async (
  place: Place,
  settings: Readonly<Record<StepWord, StepWord>>,
): Promise<void> => {
  const { git } = repoIn(place, place.root);
  for (const [name, value] of Object.entries(settings))
    await git("config", "--global", name, value);
};

/** A file of a repo's folder, its folders made with it. */
export const writes = ({ folder }: Repo, file: StepWord, text: StepWord): void => {
  const at = join(folder, file);
  mkdirSync(dirname(at), { recursive: true });
  writeFileSync(at, text);
};
export const textIn = ({ folder }: Repo, file: StepWord): StepWord =>
  readFileSync(join(folder, file), "utf8");
export const isThere = ({ folder }: Repo, file: StepWord): ReturnType<typeof existsSync> =>
  existsSync(join(folder, file));
export const takesAway = ({ folder }: Repo, file: StepWord): void => {
  rmSync(join(folder, file));
};

export const headOf = async ({ git }: Repo): Promise<Commit> => {
  const head = await git("rev-parse", "HEAD");
  return commitSchema.parse(head);
};
/** All that's in the folder committed, saying these very words. */
export const commits = async (repo: Repo, says: StepWord): Promise<Commit> => {
  await repo.git("add", "--all");
  const words = ["commit", "--quiet", "--allow-empty", "--cleanup=verbatim", "--file=-"];
  const ended = await repo.tries(words, `${says}\n`);
  printedOf(words, ended);
  return headOf(repo);
};

/** Another folder of the repo's, on a new branch. */
export const anotherFolder = async (
  { place, git }: Repo,
  name: StepWord,
  from: StepWord,
): Promise<Repo> => {
  const folder = folderCalled(place, name);
  await git("worktree", "add", "--quiet", "-b", name, folder, from);
  return repoIn(place, folder);
};
/** A clone: whole, or given the last commit alone, which git does only where it's asked by an address. */
export const cloneOf = async (
  { place, folder }: Repo,
  name: StepWord,
  has: "all" | "the last commit",
): Promise<Repo> => {
  const to = folderCalled(place, name);
  const cut = has === "all" ? [] : ["--depth=1"];
  await repoIn(place, place.root).git("clone", "--quiet", ...cut, `file://${folder}`, to);
  return repoIn(place, to);
};

/** One of git's own files, wherever this folder has it. */
export const ownFile = async ({ folder, git }: Repo, name: StepWord): Promise<FilePath> => {
  const at = await git("rev-parse", "--path-format=absolute", "--git-path", name);
  return filePathSchema.parse(join("/", at === "" ? folder : at));
};
/** Its own settings ignore the files that `pattern` is of, and nothing that's committed says so. */
export const ignores = async (repo: Repo, pattern: StepWord): Promise<void> => {
  const at = await ownFile(repo, "info/exclude");
  mkdirSync(dirname(at), { recursive: true });
  appendFileSync(at, `${pattern}\n`);
};
