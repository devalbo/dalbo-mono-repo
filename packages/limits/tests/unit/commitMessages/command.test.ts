import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { commitMessagesRun, USAGE } from "../../../src/commitMessages/command.ts";
import { gitPrintedSchema } from "../../../src/commitMessages/onBranch.ts";
import type { GitAnswer } from "../../../src/commitMessages/onBranch.ts";
import type { Words } from "#tests/helpers/written.ts";

/** commit-messages over a git stood in (slice-023g): which commits it reads, and when it can't say. No git is run. */

const [MAIN, HEAD, ORIGIN] = ["a".repeat(40), "b".repeat(40), "c".repeat(40)];
const printed = (text: Words): GitAnswer => ({
  kind: "printed",
  text: gitPrintedSchema.parse(text),
});
const NONE: GitAnswer = { kind: "none" };
const FAILED: GitAnswer = { kind: "failed", why: shownWords("fatal: not a git repository") };

const SHALLOW = "rev-parse --is-shallow-repository";
const ref = (name: Words) => `rev-parse --verify --quiet ${name}^{commit}`;
const log = (base: Words, head: Words) =>
  `--no-replace-objects log -z --no-show-signature --encoding=UTF-8 --format=%H%n%B ${base}..${head} --`;

/** A branch a commit ahead of `main`, each answer by the words it's asked in; `changed` lays others over. */
type Answers = Readonly<Record<PropertyKey, GitAnswer>>;
const run = (changed: Answers = {}) => {
  const answers = new Map(
    Object.entries<GitAnswer>({
      [SHALLOW]: printed("false\n"),
      [ref("HEAD")]: printed(`${HEAD}\n`),
      [ref("refs/heads/main")]: printed(`${MAIN}\n`),
      [log(MAIN, HEAD)]: printed(`${HEAD}\nfix: a\n\0${ORIGIN}\nplan: b\n\0`),
      ...changed,
    }),
  );
  return commitMessagesRun(
    [],
    () => (words) =>
      answers.get(words.join(" ")) ?? {
        kind: "failed",
        why: shownWords(`asked ${words.join(" ")}`),
      },
  );
};
const judged = (passed: boolean, ...lines: readonly Words[]) => ({
  kind: "judged",
  report: {
    exit: passed ? 0 : 1,
    lines,
    counts: passed ? [] : [{ of: "more-than-a-subject", in: ".", many: 1, needsApproval: false }],
  },
});
const READ_NONE =
  "commit-messages ✓: none to read: HEAD has no commit that main hasn't, or on main, origin/main";
const ON_MAIN = { [ref("HEAD")]: printed(`${MAIN}\n`) };
const AT_ORIGIN = { [ref("refs/remotes/origin/main")]: printed(`${ORIGIN}\n`) };

describe("commit-messages, what it reads", () => {
  it("reads the commits HEAD has and main hasn't", () => {
    // Act, Assert
    expect(run()).toStrictEqual(judged(true, "commit-messages ✓: 2 read, each one line"));
  });

  it("keeps a message whole, blank lines and all", () => {
    // Act, Assert
    expect(run({ [log(MAIN, HEAD)]: printed(`${HEAD}\nfix: a\n\nwhy\n\0`) })).toStrictEqual(
      judged(
        false,
        '✗ bbbbbbbb "fix: a" has more than its subject:',
        "    why",
        "commit-messages ✗: 1 refused of 1 read: a message is one line, with no body and no trailer",
      ),
    );
  });

  it("on main, reads what origin/main hasn't", () => {
    // Arrange
    const pushed = { [log(ORIGIN, MAIN)]: printed(`${MAIN}\nfix: straight on main\n\0`) };

    // Act, Assert
    expect(run({ ...ON_MAIN, ...AT_ORIGIN, ...pushed })).toStrictEqual(
      judged(true, "commit-messages ✓: 1 read, each one line"),
    );
  });

  it("on main, reads none with no origin/main, or with all of it pushed", () => {
    // Arrange
    const nothing = { [log(ORIGIN, MAIN)]: printed("") };

    // Act, Assert
    expect(run({ ...ON_MAIN, [ref("refs/remotes/origin/main")]: NONE })).toStrictEqual(
      judged(true, READ_NONE),
    );
    expect(run({ ...ON_MAIN, ...AT_ORIGIN, ...nothing })).toStrictEqual(judged(true, READ_NONE));
  });
});

const NOT_A_REPO = "fatal: not a git repository";
const unable: readonly (readonly [what: Words, changed: Answers, why: Words])[] = [
  [
    "a clone without its history",
    { [SHALLOW]: printed("true\n") },
    "this clone hasn't its whole history: git fetch --unshallow",
  ],
  ["git silent on that", { [SHALLOW]: NONE }, "git gave no answer"],
  ["a folder that isn't a repo", { [SHALLOW]: FAILED }, NOT_A_REPO],
  ["no commit yet", { [ref("HEAD")]: NONE }, "HEAD has no commit"],
  ["no main", { [ref("refs/heads/main")]: NONE }, "there's no branch main here to compare with"],
  [
    "git failing on origin/main",
    { ...ON_MAIN, [ref("refs/remotes/origin/main")]: FAILED },
    NOT_A_REPO,
  ],
  ["git log failing", { [log(MAIN, HEAD)]: FAILED }, NOT_A_REPO],
  ["git log silent", { [log(MAIN, HEAD)]: NONE }, `git log had nothing to say of ${MAIN}..${HEAD}`],
];

describe("commit-messages, when git can't say", () => {
  it.each(unable)("never passes: %s", (_what, changed, why) => {
    // Act, Assert
    expect(run(changed)).toStrictEqual({
      kind: "unable",
      why: `commit-messages: couldn't look: ${why}`,
    });
  });

  it("refuses a second root", () => {
    // Act, Assert
    expect(commitMessagesRun(["a", "b"], () => () => NONE)).toStrictEqual({
      kind: "unable",
      why: USAGE,
    });
  });
});
