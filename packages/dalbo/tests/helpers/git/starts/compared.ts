import { readFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { type BranchName, fileTextSchema } from "dalbo-facts";
import { filesOf } from "#src/facts/export/zip.ts";
import { rowsOfCsv } from "#tests/helpers/commandsRun.ts";
import { commandSchema } from "#tests/helpers/featureWords.ts";
import { passed } from "#tests/helpers/jsonStoreHeld.ts";
import { filesAt } from "./repoState.ts";
import type { StartRepo } from "./startRepo.ts";

/** What two starts left, compared (slice-044): the plan's Validation, a line of its table each. */

/** Every run's own row and timings, and the steps dalbo ran itself (the plan's Design 10), which say how it was asked: the two ways never agree on those. */
const HOW_ASKED = new Set([
  "commandRan.csv",
  "measured.csv",
  "runStarted.csv",
  "runStageReached.csv",
  "runEnded.csv",
]);

/** Every row the store holds, by its type, all but its id and its time; in an order of its own words. */
export const rowsKept = async (repo: StartRepo) => {
  const zip = join(tempFolder("dalbo-start-rows-"), "rows.zip");
  const ran = await repo.dalbo(
    repo.main,
    commandSchema.parse(`pnpm dalbo facts export ${zip} --author devalbo`),
  );
  passed(ran);
  const contents = await readFile(zip);
  const read = filesOf(new Uint8Array(contents));
  if (read.is === "refused") throw new Error(`the export can't be read: ${read.why}`);
  return read.files
    .filter(({ name }) => name.endsWith(".csv") && !HOW_ASKED.has(name))
    .flatMap(({ name, bytes }) =>
      rowsOfCsv(new TextDecoder().decode(bytes)).map(({ id: _id, atTime: _at, ...row }) =>
        fileTextSchema.parse(`${name} ${JSON.stringify(row)}`),
      ),
    )
    .toSorted();
};

/** Git's changes in the order they were made, the folder's own left out: what a person makes by hand before they start. */
const stepsOf = (repo: StartRepo) =>
  repo
    .state()
    .ran.filter(({ program, words }) => program === "git" && words[0] !== "worktree")
    .map(({ at, words }) => ({ in: relative(dirname(repo.folder), at), words }));

/** A branch, and every commit on it, whole: its files, its subject and what it's from. */
const branchOf = (repo: StartRepo, branch: BranchName) => {
  const state = repo.state();
  const head = state.branches[branch];
  return head === undefined ? null : { head, commit: state.commits[head] };
};

/** The plan's file at the branch's head, by its path; none for a start with no plan. */
const planOf = (repo: StartRepo, branch: BranchName) =>
  Object.entries(branchOf(repo, branch)?.commit?.files ?? {}).filter(([path]) =>
    path.endsWith(`/${branch}.md`),
  );

/** Everything the plan's table compares, by its name there. */
export const left = async (repo: StartRepo, branch: BranchName) => {
  const rows = await rowsKept(repo);
  return {
    "git steps": stepsOf(repo),
    rows,
    plan: planOf(repo, branch),
    branch: branchOf(repo, branch),
  };
};
export type Left = Awaited<ReturnType<typeof left>>;

/**
 * What a refusal may not change: what git knows, every row, and the files on disk in the main checkout and in the folder
 * asked for. What ran is left out, as a refusal may ask questions.
 */
export const standing = async (repo: StartRepo, asked?: StartRepo["folder"]) => {
  const { ran: _ran, stop: _stop, ...git } = repo.state();
  const files = { main: filesAt(repo.main), asked: filesAt(asked ?? repo.folder) };
  const rows = await rowsKept(repo);
  return { git, rows, files };
};
