import { branchNameSchema, commitSchema, filePathSchema, planPathSchema } from "dalbo-facts";
import {
  checkpointPathSchema,
  checkpointSubjectSchema,
  stagedTreeSchema,
} from "dalbo-version-control";
import {
  gitBranches,
  gitCheckpoints,
  gitHistory,
  type Runner,
  startLooks,
} from "dalbo-version-control-git";
import { gitConflicts } from "dalbo-version-control-git/node";
import { describe, expect, it } from "vitest";
import { failureOf } from "dalbo-version-control/shared-test";
import { commandsOf, ended, printed, scripted } from "#tests/helpers/scriptedGit.ts";

/** A question that's several of git's: whichever of them can't be asked, that's what's said, and no answer is made of the rest (slice-057o). */

type Script = Parameters<typeof scripted>[0];
type Asks = (runner: Runner) => Parameters<typeof failureOf>[0];

/** What's said with each command that `ask` comes to stopped in its turn, beside what it's to be. */
const stoppedAtEach = async (script: Script, ask: Asks) => {
  const whole = scripted(script);
  await ask(whole.runner);
  const commands = commandsOf(whole);
  const said = await Promise.all(
    commands.map((command) => failureOf(ask(scripted({ ...script, [command]: [] }).runner))),
  );
  const expected = commands.map(
    (command) => `git ${command} couldn't be started in /r: unscripted: git ${command}`,
  );
  return { said, expected };
};

const HERE = filePathSchema.parse("/r");
const MAIN = branchNameSchema.parse("main");
const SLICE = branchNameSchema.parse("slice-b");
const [FIRST, SECOND, THIRD] = ["1".repeat(40), "2".repeat(40), "3".repeat(40)];
const BLOB = "a".repeat(40);
const COMMIT = commitSchema.parse(FIRST);
const FILE = filePathSchema.parse("a.md");
const TREE = stagedTreeSchema.parse(BLOB);
const PATHS = [checkpointPathSchema.parse(FILE)];
const BROKEN = ended(128, "fatal: broken");
const BUSY = ended(128, "fatal: Unable to create '/r/.git/index.lock': File exists.");

const AS_IS = "--no-replace-objects";
const HEAD_OF = `${AS_IS} rev-parse --verify --quiet refs/heads`;
const MAIN_THERE = { [`${HEAD_OF}/main`]: printed(FIRST) };
const SLICE_THERE = { [`${HEAD_OF}/slice-b`]: printed(SECOND) };
const LINE = `${AS_IS} rev-list --first-parent refs/heads`;
const DIFF = `${AS_IS} diff-tree -r -z --no-abbrev --no-commit-id --ignore-submodules=none`;
const OWN = `${AS_IS} rev-list --reverse --first-parent refs/heads/slice-b ^refs/heads/main`;
const EACH = `${AS_IS} for-each-ref --format=%(refname:lstrip=2) refs/heads`;
const MERGED = `${AS_IS} for-each-ref --merged=refs/heads/main --format=%(refname:lstrip=2) refs/heads`;
const PLANS = `${AS_IS} ls-tree -r --full-tree --name-only refs/heads/main -- a.md`;
const STATUS =
  "--no-optional-locks status --porcelain=v2 --branch -z --no-renames --untracked-files=all --ignore-submodules=none";
const CHANGED = { [STATUS]: printed("# branch.head records\0? a.md\0") };
const ADD = "--literal-pathspecs add --pathspec-from-file=- --pathspec-file-nul";
const MOVES = "diff-tree -r -z -M --diff-filter=R --name-status --no-relative";
const HEAD_LISTED = `100644 ${BLOB} 1\ta.md\0`;

type Row = readonly [what: ReturnType<typeof String.raw>, script: Script, ask: Asks];
const history: readonly Row[] = [
  [
    "whether a branch there has been at a commit",
    { [`${LINE}/main`]: BROKEN, ...MAIN_THERE },
    (runner) => gitHistory(runner).beenAt(HERE, MAIN, COMMIT),
  ],
  [
    "whether a branch there has a file",
    { [`${AS_IS} ls-tree -z --full-tree refs/heads/main -- a.md`]: BROKEN, ...MAIN_THERE },
    (runner) => gitHistory(runner).has(HERE, MAIN, FILE),
  ],
  [
    "where this folder left a commit",
    {
      [`${AS_IS} rev-parse --verify --quiet MERGE_HEAD`]: ended(1, ""),
      [`${AS_IS} merge-base ${FIRST} HEAD`]: printed(FIRST),
    },
    (runner) => gitHistory(runner).leftAt(HERE, COMMIT),
  ],
  [
    "the files under a folder",
    {
      [`${AS_IS} rev-parse --verify --quiet ${FIRST}^{commit}`]: printed(FIRST),
      [`${AS_IS} ls-tree -r -z --full-tree ${FIRST} -- a.md`]: printed(
        `100644 blob ${BLOB}\ta.md\0`,
      ),
      [`${AS_IS} cat-file --batch -z`]: printed(`${BLOB} blob 1\na\n`),
    },
    (runner) => gitHistory(runner).filesAt(HERE, COMMIT, FILE),
  ],
  [
    "some files' texts, one of them not there",
    {
      [`${AS_IS} rev-parse --verify --quiet ${FIRST}^{commit}`]: printed(FIRST),
      [`${AS_IS} cat-file --batch -z`]: printed(`${FIRST}:a.md missing\n`),
      [`${AS_IS} ls-tree -r -z --full-tree ${FIRST}`]: printed(""),
    },
    (runner) => gitHistory(runner).textsAt(HERE, COMMIT, [FILE]),
  ],
];
const branches: readonly Row[] = [
  [
    "what a branch began with",
    {
      ...MAIN_THERE,
      ...SLICE_THERE,
      [OWN]: printed(SECOND),
      [`${AS_IS} rev-parse --verify ${SECOND}^`]: printed(FIRST),
      [`${DIFF} --diff-filter=A ${FIRST} ${SECOND}`]: printed(""),
    },
    (runner) =>
      gitBranches(runner, () => Promise.reject(new Error("no start's asked for"))).sliceStart(
        HERE,
        SLICE,
        MAIN,
      ),
  ],
  [
    "where some branches are",
    { [EACH]: printed("main\nslice-b\n"), [MERGED]: printed("main\n"), [PLANS]: printed("") },
    (runner) =>
      gitBranches(runner, () => Promise.reject(new Error("no start's asked for"))).branchesAt(
        HERE,
        [{ branch: SLICE, onto: MAIN, plan: planPathSchema.parse("a.md") }],
      ),
  ],
  [
    "what a start's branch has",
    {
      ...SLICE_THERE,
      [`${LINE}/main`]: printed(FIRST),
      [`${LINE}/slice-b`]: printed(`${SECOND}\n${FIRST}\n`),
      [`${DIFF} --name-only --diff-filter=a ${FIRST} ${SECOND}`]: printed(""),
      [`${DIFF} --diff-filter=A ${FIRST} ${SECOND}`]: printed(""),
    },
    (runner) => startLooks(runner).branchHas(HERE, SLICE, MAIN),
  ],
  [
    "what a stopped merge has in conflict",
    {
      "rev-parse --verify --quiet HEAD": printed(FIRST),
      "rev-parse --verify --quiet MERGE_HEAD": printed(SECOND),
      [`merge-base ${FIRST} ${SECOND}`]: printed(THIRD),
      [`${MOVES} ${THIRD} ${FIRST}`]: printed(""),
      [`${MOVES} ${THIRD} ${SECOND}`]: printed(""),
      "ls-files -z --unmerged --full-name -- :(top)": printed(HEAD_LISTED),
      [`cat-file blob ${BLOB}`]: printed("was\n"),
    },
    (runner) => gitConflicts(runner).inConflict(HERE),
  ],
];
const checkpoints: readonly Row[] = [
  [
    "how the records are",
    { ...CHANGED, "rev-parse --quiet --verify MERGE_HEAD": ended(1, "") },
    (runner) => gitCheckpoints(runner).state(HERE),
  ],
  [
    "a file put forward",
    { ...CHANGED, [ADD]: printed(""), "write-tree": printed(TREE) },
    (runner) => gitCheckpoints(runner).stage(HERE, PATHS, () => true),
  ],
  [
    "one put forward and taken back",
    { ...CHANGED, [ADD]: printed(""), "write-tree": BUSY, "reset --quiet": printed("") },
    (runner) => gitCheckpoints(runner).stage(HERE, PATHS, () => true),
  ],
  [
    "what's put forward committed",
    {
      "write-tree": printed(TREE),
      "commit --quiet --message=records: a line": printed(""),
      "rev-parse HEAD": printed(FIRST),
    },
    (runner) =>
      gitCheckpoints(runner).commit(HERE, checkpointSubjectSchema.parse("records: a line"), TREE),
  ],
];

describe("a question that's several of git's, any one of them not asked", () => {
  it.each([...history, ...branches, ...checkpoints])(
    "is that one's failure, never an answer: %s",
    async (_what, script, ask) => {
      // Act
      const { said, expected } = await stoppedAtEach(script, ask);

      // Assert
      expect(said).toStrictEqual(expected);
      expect(new Set(said).size).toBe(Object.keys(script).length);
    },
  );
});
