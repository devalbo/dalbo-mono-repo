import type { Commit } from "dalbo-facts";
import { commits, headOf, type Repo, writes } from "#tests/helpers/real/repo.ts";
import type { Named } from "#tests/helpers/real/scene.ts";
import { cellOf, type StepWord, type Table } from "#tests/helpers/real/words.ts";

/** A table of commits made, the oldest first (slice-066). */

/** One commit: its name, the branch it's on, what it's made from, what it says, and what it does to the folder. */
export interface Planned {
  readonly name: StepWord;
  readonly on: StepWord;
  /** None: a beginning of its own. */
  readonly from: StepWord | null;
  /** What's merged in it. */
  readonly merged: StepWord | null;
  readonly says: StepWord;
  readonly file: StepWord;
}

const MADE_FROM = /^(?:nothing(?:: a beginning of its own)?|\w+(?:, with \w+ merged)?)$/u;
/** What a commit is made from, and what's merged in it: none, for a beginning. */
const fromSaid = (said: StepWord): readonly StepWord[] => {
  if (!MADE_FROM.test(said)) throw new Error(`no step knows what this is: ${said}`);
  return said.startsWith("nothing") ? [] : said.replace(/ merged$/u, "").split(", with ");
};
/** A row by "what it's made from", each commit with a file of its own, or all with the one. */
export const plannedBy =
  (fileOf: (name: StepWord) => StepWord) =>
  (row: ReturnType<Table["hashes"]>[number]): Planned => {
    const [from, merged] = fromSaid(cellOf(row, "what it's made from"));
    const name = cellOf(row, "commit");
    return {
      name,
      on: cellOf(row, "on"),
      from: from ?? null,
      merged: merged ?? null,
      says: row["what it says"] ?? `the commit ${name}`,
      file: fileOf(name),
    };
  };

type Made = Pick<Named<Commit>, "get">;
/** The folder put on the branch, made where it isn't there yet. */
const goesTo = async ({ git, tries }: Repo, { on, from }: Planned, so: Made): Promise<void> => {
  const { stdout } = await tries(["branch", "--list", on]);
  const now = await git("branch", "--show-current");
  if (stdout !== "") await git("switch", "--quiet", on);
  else if (from !== null) await git("switch", "--quiet", "--create", on, so.get(from));
  else if (now !== on) await git("switch", "--quiet", "--orphan", on);
};

const makesOne = async (repo: Repo, planned: Planned, so: Made): Promise<Commit> => {
  await goesTo(repo, planned, so);
  const { from, merged, says, name, file } = planned;
  if (from !== null) {
    const at = await headOf(repo);
    if (at !== so.get(from)) throw new Error(`${name} would be made from ${at}, not ${from}`);
  }
  if (merged !== null) {
    await repo.git("merge", "--quiet", "--no-ff", "-m", says, so.get(merged));
    return headOf(repo);
  }
  writes(repo, file, `as ${name} has it\n`);
  return commits(repo, says);
};

/** Each made in turn, given by its name. The folder is left on the last one's branch. */
export const makesAll = async (
  repo: Repo,
  rows: readonly Planned[],
  commitsMade: Named<Commit>,
): Promise<void> => {
  for (const planned of rows) {
    const commit = await makesOne(repo, planned, commitsMade);
    commitsMade.put(planned.name, commit);
  }
};
