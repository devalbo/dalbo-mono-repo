import { shownWords } from "dalbo-brands";
import {
  type AskGit,
  type CheckReport,
  fileTextSchema,
  gitPrintedSchema,
  type Ports,
  repoPathSchema,
} from "dalbo-limits";
import { LISTS } from "#src/counts/approvedLists.ts";
import { listsHeldRun } from "#src/counts/held/command.ts";
import type { Json, Words } from "#tests/helpers/written.ts";

/** A repo whose approved lists were one way where its branch left `main`, and are another now, git stood in (slice-047d). No git is run. */

type GitAnswer = ReturnType<AskGit>;
/** Each file's text, or what's in it as JSON; null where it isn't there. */
export type Files = Readonly<Record<PropertyKey, Json | null>>;
/** Each answer that isn't the usual one, by the words it's asked in. */
export type Answers = Readonly<Record<PropertyKey, GitAnswer>>;

/** A commit's hash, by the letter it's made of. */
const commit = (letter: Words) => letter.repeat(40);
export const HEAD = commit("a");
export const MAIN = commit("b");
export const LEFT = commit("c");
export const ORIGIN = commit("d");
export const MERGING = commit("e");
export const printed = (text: Words): GitAnswer => ({
  kind: "printed",
  text: gitPrintedSchema.parse(text),
});
export const NONE: GitAnswer = { kind: "none" };
export const FAILED: GitAnswer = { kind: "failed", why: shownWords("fatal: git broke") };

export const ref = (name: Words): Words => `rev-parse --verify --quiet ${name}^{commit}`;
export const SHALLOW = "rev-parse --is-shallow-repository";
export const APPROVERS = "dalbo/approvers.json";

const LOG =
  "--no-replace-objects -c log.showRoot=true log -s --no-show-signature --format=%H --diff-merges=separate --full-history";
/** Asked whether `list` had what `sought` is up to where the branch left. */
export const looked = (list: Words, sought: Words): Words =>
  `${LOG} -S${sought} ${LEFT} -- ${list}`;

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

/** git's answer for each approval a list has had. */
const hadBefore = (had: Scene["had"]): Answers =>
  Object.fromEntries(had?.map(([list, sought]) => [looked(list, sought), printed(HEAD)]) ?? []);

/** What git says of a branch that left `main` with nothing being merged, but where the scene says otherwise. */
const saidOf = ({ had, answers }: Scene): Answers => ({
  [SHALLOW]: printed("false\n"),
  [ref("HEAD")]: printed(`${HEAD}\n`),
  [ref("refs/heads/main")]: printed(`${MAIN}\n`),
  [ref("MERGE_HEAD")]: NONE,
  [`merge-base ${MAIN} HEAD`]: printed(`${LEFT}\n`),
  ...hadBefore(had),
  ...answers,
});

/** git, over the lists as they were: what it's asked that a repo has no answer for fails. */
const gitOver = (scene: Scene): AskGit => {
  const then: Files = { ...EMPTY, ...scene.was };
  const usual = new Map(Object.entries(saidOf(scene)));
  return (words) => {
    const said = words.join(" ");
    const answer = usual.get(said);
    if (answer !== undefined) return answer;
    if (said.startsWith(`--no-replace-objects ls-tree -z --name-only ${LEFT} -- `))
      return printed(words.filter((path) => textOf(then[path]) !== null).join("\0"));
    const text = textOf(then[said.replace(`--no-replace-objects cat-file blob ${LEFT}:`, "")]);
    if (text !== null) return printed(text);
    return said.startsWith(`${LOG} -S`) && said.includes(` ${LEFT} -- `) ? printed("") : FAILED;
  };
};

/** The files as they are now. */
export const filesOver = (scene: Scene): Ports => {
  const today: Files = { ...EMPTY, ...scene.now };
  const there = Object.keys(today).filter((path) => textOf(today[path]) !== null);
  return {
    listPaths: () => there.map((path) => repoPathSchema.parse(path)),
    readText: (path) => fileTextSchema.nullable().parse(textOf(today[path])),
  };
};

export const heldOver = (scene: Scene): Promise<CheckReport> =>
  listsHeldRun([], { gitAt: () => gitOver(scene), portsAt: () => filesOver(scene) });
