import { shownWords } from "dalbo-brands";
import { type Commit, commitSchema, fileTextSchema as heldTextSchema } from "dalbo-facts";
import { type CheckReport, fileTextSchema, type Ports, repoPathSchema } from "dalbo-limits";
import { VersionControlFailedError } from "dalbo-version-control";
import { LISTS } from "#src/counts/approvedLists.ts";
import { listsHeldRun } from "#src/counts/held/command.ts";
import type { AsksLists } from "#src/counts/held/history.ts";
import type { Json, Words } from "#tests/helpers/written.ts";

/** A repo whose approved lists were one way where its branch left `main`, and are another now, version control stood in (slice-047d). Nothing is started. */

/** Each file's text, or what's in it as JSON; null where it isn't there. */
export type Files = Readonly<Record<PropertyKey, Json | null>>;
/** Each answer that isn't the usual one. */
export type Answers = Partial<AsksLists>;

/** A commit's hash, by the letter it's made of. */
const commit = (letter: Words) => commitSchema.parse(letter.repeat(40));
export const HEAD = commit("a");
export const MAIN = commit("b");
export const LEFT = commit("c");
export const ORIGIN = commit("d");
/** What version control says of itself where it can't answer. */
export const BROKE = "the history couldn't be read";
export const fails = (): Promise<never> =>
  Promise.reject(new VersionControlFailedError(shownWords(BROKE)));
export const APPROVERS = "dalbo/approvers.json";

/** An approval in its parts, by its time. */
export const approvedAt = (at: Words, more?: Files): Json => ({
  approver: "devalbo",
  at,
  asked: "may this go up?",
  words: "yes",
  ...more,
});

/** When what was there from the start was approved. */
export const LONG_BEFORE = "2026-12-01T12:00:00.000Z";
/** An approval over the whole of a list. */
export const OVER_ALL: Json = [approvedAt(LONG_BEFORE)];
const NO_ROWS = { approvedBy: [], rows: [] };
/** Each list with no row in it, as a repo has it that allows nothing. */
export const EMPTY: Files = {
  "naked-types.approved.json": { ...NO_ROWS, forGood: [] },
  "starts-git.approved.json": { ...NO_ROWS, forGood: [] },
  "subject-uses.approved.json": NO_ROWS,
  "code-smells.approved.json": NO_ROWS,
  "lint-counts.approved.json": {
    ...NO_ROWS,
    measured: { leftOut: [] },
    measuredApprovedBy: approvedAt(LONG_BEFORE),
  },
  "folder-sizes.approved.json": NO_ROWS,
  "limits.approved.json": NO_ROWS,
  "switched-off-checks.approved.json": NO_ROWS,
  "coverage-exclusions.approved.json": NO_ROWS,
  "config-conventions.approved.json": NO_ROWS,
  "secrets-scan-allowed.approved.json": [],
  [APPROVERS]: { approvers: ["devalbo"] },
};
/** Every list the check is told of has its form here. */
export const NAMED = LISTS.map(({ file }) => String(file));

export interface Scene {
  /** What differs from `EMPTY`, where the branch left `main` and as it is now. */
  readonly was?: Files;
  readonly now?: Files;
  /** What a list had before, each by the list and what's looked for. */
  readonly had?: readonly (readonly [list: Words, sought: Words])[];
  readonly answers?: Answers;
}
const textOf = (held: Json | null | undefined): Words | null => {
  if (held === undefined || held === null) return null;
  return typeof held === "string" ? held : JSON.stringify(held);
};

/** Where the branch left the commit `main` is at. Asked of any other, it fails. */
export const leftWhereMainIs =
  (main: Commit): AsksLists["leftAt"] =>
  (_root, from) =>
    from === main ? Promise.resolve(LEFT) : fails();

/** A branch that left `main` with nothing being merged, but where the scene says otherwise. Asked of another commit than the ones it has, it fails. */
export const asksOver = ({ was, had, answers }: Scene): AsksLists => {
  const then: Files = { ...EMPTY, ...was };
  return {
    isWhole: () => Promise.resolve(true),
    at: () => Promise.resolve(HEAD),
    headOf: () => Promise.resolve(MAIN),
    sharedHeadOf: fails,
    leftAt: leftWhereMainIs(MAIN),
    textsAt: (_root, asked, paths) =>
      asked === LEFT
        ? Promise.resolve(paths.map((path) => heldTextSchema.nullable().parse(textOf(then[path]))))
        : fails(),
    everHeld: (_root, { upTo, path, words }) =>
      upTo === LEFT
        ? Promise.resolve(had?.some(([list, at]) => list === path && at === words) === true)
        : fails(),
    ...answers,
  };
};

/** The files as they are now. */
export const filesOver = (scene: Scene): Ports => {
  const today: Files = { ...EMPTY, ...scene.now };
  const there = Object.keys(today).filter((path) => textOf(today[path]) !== null);
  return {
    listPaths: () => Promise.resolve(there.map((path) => repoPathSchema.parse(path))),
    readText: (path) => fileTextSchema.nullable().parse(textOf(today[path])),
  };
};

export const heldOver = (scene: Scene): Promise<CheckReport> =>
  listsHeldRun([], { asks: asksOver(scene), portsAt: () => filesOver(scene) });
