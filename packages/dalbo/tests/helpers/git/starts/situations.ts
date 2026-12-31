import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
  type BranchName,
  branchNameSchema,
  type FilePath,
  filePathSchema,
  fileTextSchema,
} from "dalbo-facts";
import { MAIN } from "#src/commands/sliceStart.ts";
import { commandSchema } from "#tests/helpers/featureWords.ts";
import { passed } from "#tests/helpers/jsonStoreHeld.ts";
import { withCommit } from "./repoState.ts";
import { byHand } from "./starting.ts";
import type { StartRepo } from "./startRepo.ts";

/** How a repo is before a start, by the words a scenario says it in (slice-044). */

type Made = (repo: StartRepo) => Promise<void>;

const TITLE = "Validate slice start";
/** The branch a start of slice-001 makes, by that title. */
export const OWN = branchNameSchema.parse("slice-001-validate-slice-start");
const PLAN_AT = filePathSchema.parse(`docs/dalbo/plans/${OWN}.md`);

/** A dalbo command of the maintainer's, in the main checkout, that has to do what it says. */
const dalbo =
  (words: TemplateStringsArray): Made =>
  async (repo) => {
    const ran = await repo.dalbo(
      repo.main,
      commandSchema.parse(`pnpm dalbo ${words.join("")} --author devalbo`),
    );
    passed(ran);
  };

const inTurn =
  (...each: readonly Made[]): Made =>
  async (repo) => {
    for (const make of each) await make(repo);
  };

export const THEIRS = fileTextSchema.parse("somebody's own\n");

/** A commit on a branch, made there by somebody: `main`'s files put in the main checkout too. */
export const committedOn = async (
  repo: StartRepo,
  branch: BranchName,
  file: FilePath,
  text: typeof THEIRS,
) => {
  repo.change((state) => {
    const from = state.branches[branch] ?? state.branches[MAIN] ?? null;
    const files = { ...(from === null ? {} : state.commits[from]?.files), [file]: text };
    const made = withCommit(state, { parent: from, subject: text, files });
    const folders = state.folders.map((each) =>
      each.branch === branch ? { ...each, head: made.id, index: files } : each,
    );
    return { ...made.state, folders, branches: { ...state.branches, [branch]: made.id } };
  });
  if (branch !== MAIN) return;
  await mkdir(dirname(join(repo.main, file)), { recursive: true });
  await writeFile(join(repo.main, file), text);
};

export const branched =
  (branch: BranchName, from: BranchName) =>
  (repo: Pick<StartRepo, "change">): Promise<void> => {
    repo.change((state) => {
      const at = state.branches[from];
      if (at === undefined) throw new Error(`no ${from}`);
      return { ...state, branches: { ...state.branches, [branch]: at } };
    });
    return Promise.resolve();
  };

/** A plan from the template, ready to start from, in the folder `where` says. */
const drafted =
  (where: (repo: StartRepo) => StartRepo["main"]): Made =>
  async (repo) => {
    const template = await readFile(join(repo.main, "docs/dalbo/plans/TEMPLATE.md"), "utf8");
    await writeFile(join(where(repo), "draft.md"), template.replace("<title>", TITLE));
  };

/** The draft in the main checkout put on `main`, so a folder made from it has it. */
const draftCommitted: Made = async (repo) => {
  const contents = await readFile(join(repo.main, "draft.md"), "utf8");
  const text = fileTextSchema.parse(contents);
  await committedOn(repo, MAIN, filePathSchema.parse("draft.md"), text);
};

const WORK = filePathSchema.parse("theirs.md");
const ADDED = dalbo`slice add --name "validate"`;
const PART = dalbo`slice add --name "a part" --parent slice-001`;
const VERIFICATION = dalbo`slice add --purpose verification --name "its checks" --parent slice-001`;
/** The parent's start, whole, in a folder of its own. */
const STARTED: Made = async (repo) => {
  await byHand(repo, commandSchema.parse(`slice-001 --title "${TITLE}"`), {
    at: filePathSchema.parse(join(repo.folder, "..", "parent")),
  });
};
const PURPOSE = branchNameSchema.parse("slice-001.verification");
const BY_HAND = branchNameSchema.parse("by-hand");
export const SITUATIONS = new Map([
  ["slice-001 is added", ADDED],
  ["slice-001 is added and planned", inTurn(ADDED, dalbo`slice set slice-001 --state planned`)],
  ["slice-001 is added and building", inTurn(ADDED, dalbo`slice set slice-001 --state building`)],
  [
    "slice-001 is added, and a draft is in the main checkout",
    inTurn(
      ADDED,
      drafted(({ main }) => main),
    ),
  ],
  [
    "slice-001 is added, and a draft is outside the repo",
    inTurn(
      ADDED,
      drafted(({ folder }) => filePathSchema.parse(join(folder, ".."))),
    ),
  ],
  ["slice-001 is started, and its branch made", inTurn(ADDED, STARTED)],
  [
    "slice-001 is started, its branch made, and slice-001a added under it",
    inTurn(ADDED, STARTED, PART),
  ],
  [
    "slice-001a is added under slice-001, and branch by-hand is made",
    inTurn(ADDED, PART, branched(BY_HAND, MAIN)),
  ],
  [
    "slice-001 is started, its branch made, and its verification added",
    inTurn(ADDED, STARTED, VERIFICATION),
  ],
  [
    "slice-001 is started, and its verification added, its branch made",
    inTurn(ADDED, STARTED, VERIFICATION, branched(PURPOSE, OWN)),
  ],
  [
    "slice-001 is added, and its branch has somebody's work on it",
    inTurn(ADDED, branched(OWN, MAIN), (repo) => committedOn(repo, OWN, WORK, THEIRS)),
  ],
  [
    "slice-001 is added, and another file is committed at its plan's path",
    inTurn(ADDED, (repo) => committedOn(repo, MAIN, PLAN_AT, THEIRS)),
  ],
  [
    "slice-001 is added, and a draft is committed on main",
    inTurn(
      ADDED,
      drafted(({ main }) => main),
      draftCommitted,
    ),
  ],
]);
