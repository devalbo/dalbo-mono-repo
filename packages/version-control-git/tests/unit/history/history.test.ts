import { branchNameSchema, commitSchema, filePathSchema, fileTextSchema } from "dalbo-facts";
import { gitHistory, hashOf } from "dalbo-version-control-git";
import { describe, expect, it } from "vitest";
import { commandsOf, ended, printed, scripted } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** What's committed, by git: each question's words, and what's made of each answer. */

const HERE = filePathSchema.parse("/r");
const HEAD = commitSchema.parse("0123456789abcdef0123456789abcdef01234567");
const OLDEST = commitSchema.parse("fedcba9876543210fedcba9876543210fedcba98");
const MAIN = branchNameSchema.parse("main");
const NONE = ended(1, "");
const BROKEN = ended(128, "fatal: broken");
type Script = Parameters<typeof scripted>[0];
const historyBy = (script: Script) => gitHistory(scripted(script).runner);

describe("which repo it is", () => {
  const ASKED = "rev-list --max-parents=0 HEAD";

  it("is the oldest of its first commits' first twelve letters, asked as git has it now", async () => {
    // Act
    const repo = await valueOf(
      historyBy({ [ASKED]: printed(`${HEAD}\n${OLDEST}\n`) }).whichRepo(HERE),
    );

    // Assert
    expect(repo).toStrictEqual({ system: { shown: "git" }, own: "fedcba987654" });
  });

  it("is a throw for one with no first commit", async () => {
    // Act
    const asked = historyBy({ [ASKED]: printed("\n") }).whichRepo(HERE);

    // Assert
    await expect(asked).rejects.toThrow("no root commit");
  });

  it.each([
    ["false\n", true],
    ["true\n", false],
  ])("is whole by git's word for one cut short, %s", async (said, whole) => {
    // Act
    const isWhole = await valueOf(
      historyBy({
        "rev-parse --is-shallow-repository": printed(said),
      }).isWhole(HERE),
    );

    // Assert
    expect(isWhole).toBe(whole);
  });
});

describe("a branch's head", () => {
  const OWN = "rev-parse --verify --quiet refs/heads/main";
  const SHARED = "rev-parse --verify --quiet refs/remotes/origin/main";

  it("is asked for by its whole name, and as it was last shared", async () => {
    // Arrange
    const history = historyBy({ [OWN]: printed(`${HEAD}\n`), [SHARED]: printed(`${OLDEST}\n`) });

    // Act
    const [own, shared] = await Promise.all([
      valueOf(history.headOf(HERE, MAIN)),
      valueOf(history.sharedHeadOf(HERE, MAIN)),
    ]);

    // Assert
    expect([own, shared]).toStrictEqual([HEAD, OLDEST]);
  });

  it("is null where it isn't there, and fails where git did", async () => {
    // Arrange
    const history = historyBy({ [OWN]: NONE, [SHARED]: BROKEN });

    // Act
    const own = await valueOf(history.headOf(HERE, MAIN));
    const shared = history.sharedHeadOf(HERE, MAIN);

    // Assert
    expect(own).toBeNull();
    await expect(failureOf(shared)).resolves.toContain("fatal: broken");
  });
});

describe("whether a branch has been at a commit", () => {
  const LINE = "--no-replace-objects rev-list --first-parent refs/heads/main";
  const THERE = "--no-replace-objects rev-parse --verify --quiet refs/heads/main";

  it.each([
    ["at one on its own line", { [LINE]: printed(`${OLDEST}\n${HEAD}\n`) }, true],
    ["at one that isn't", { [LINE]: printed(`${OLDEST}\n`) }, false],
    ["where there's no such branch", { [LINE]: BROKEN, [THERE]: NONE }, false],
  ])("is told %s", async (_which, script, been) => {
    // Act
    const beenAt = await valueOf(historyBy(script).beenAt(HERE, MAIN, HEAD));

    // Assert
    expect(beenAt).toBe(been);
  });

  it("fails where the branch is there and git failed", async () => {
    // Act
    const asked = historyBy({ [LINE]: BROKEN, [THERE]: printed(HEAD) }).beenAt(HERE, MAIN, HEAD);

    // Assert
    await expect(failureOf(asked)).resolves.toContain("fatal: broken");
  });
});

describe("where two lines parted", () => {
  const MERGING = "--no-replace-objects rev-parse --verify --quiet MERGE_HEAD";
  const LEFT = `--no-replace-objects merge-base ${OLDEST} HEAD`;

  it("is a branch's and this folder's last commit in common", async () => {
    // Arrange
    const asked = "--no-replace-objects merge-base refs/heads/main HEAD";

    // Act
    const parted = await valueOf(
      historyBy({ [asked]: printed(`${OLDEST}\n`) }).partedFrom(HERE, MAIN),
    );

    // Assert
    expect(parted).toBe(OLDEST);
  });

  it.each([
    ["the commit", { [MERGING]: NONE, [LEFT]: printed(`${HEAD}\n`) }, HEAD],
    ["null where they have none", { [MERGING]: NONE, [LEFT]: NONE }, null],
    [
      "with what's being merged taken as merged",
      { [MERGING]: printed(HEAD), [`${LEFT} ${HEAD}`]: printed(`${OLDEST}\n`) },
      OLDEST,
    ],
  ])("is, from a commit, %s", async (_what, script, at) => {
    // Act
    const left = await valueOf(historyBy(script).leftAt(HERE, OLDEST));

    // Assert
    expect(left).toBe(at);
  });
});

describe("whether a branch has a file", () => {
  const PATH = filePathSchema.parse("docs/a plan.md");
  const LISTED = `--no-replace-objects ls-tree -z --full-tree refs/heads/main -- ${PATH}`;
  const THERE = "--no-replace-objects rev-parse --verify --quiet refs/heads/main";
  const line = (kind: ReturnType<typeof String.raw>) => `100644 ${kind} ${HEAD}\t${PATH}\0`;

  it.each([
    ["one that it has", { [LISTED]: printed(line("blob")) }, true],
    ["a folder", { [LISTED]: printed(line("tree")) }, false],
    ["one that it hasn't", { [LISTED]: printed("") }, false],
    ["any, where there's no such branch", { [LISTED]: BROKEN, [THERE]: NONE }, false],
  ])("is told of %s, from the top", async (_which, script, has) => {
    // Act
    const found = await valueOf(historyBy(script).has(HERE, MAIN, PATH));

    // Assert
    expect(found).toBe(has);
  });

  it("fails where the branch is there and git failed", async () => {
    // Act
    const asked = historyBy({ [LISTED]: BROKEN, [THERE]: printed(HEAD) }).has(HERE, MAIN, PATH);

    // Assert
    await expect(failureOf(asked)).resolves.toContain("fatal: broken");
  });
});

describe("the hash a text would have", () => {
  it("is asked for on stdin, writing nothing", async () => {
    // Arrange
    const git = scripted({ "hash-object --stdin": printed(`${HEAD}\n`) });

    // Act
    const hash = await valueOf(hashOf(git.runner)(HERE, fileTextSchema.parse("# a plan\n")));

    // Assert
    expect(hash).toBe(HEAD);
    expect(commandsOf(git)).toStrictEqual(["hash-object --stdin"]);
    expect(git.seen[0]?.input).toBe("# a plan\n");
  });
});
