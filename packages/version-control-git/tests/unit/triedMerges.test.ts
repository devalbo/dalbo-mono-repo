import { branchNameSchema, commitSchema, filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { gitTriedMerges } from "dalbo-version-control-git";
import { ended, endedWith, printed, scripted } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** slice-048: each way git ends when it's asked for a branch's head, or whether two commits merge. */

const AT = filePathSchema.parse("/repo");
const BRANCH = branchNameSchema.parse("slice-001-first");
const ONTO = commitSchema.parse("a".repeat(40));
const HEAD = commitSchema.parse("b".repeat(40));
const TREE = "c".repeat(40);
const HEAD_ASKED = "rev-parse --verify --quiet refs/heads/slice-001-first";
const MERGE_ASKED = `merge-tree --write-tree -z --name-only --no-messages ${ONTO} ${HEAD}`;

type End = ReturnType<typeof printed>;
const headBy = (end: End) =>
  gitTriedMerges(scripted({ [HEAD_ASKED]: end }).runner).headOf(AT, BRANCH);
const mergedBy = (end: End) =>
  gitTriedMerges(scripted({ [MERGE_ASKED]: end }).runner).between(AT, ONTO, HEAD);

describe("a branch's head", () => {
  it("is asked for as a branch, and as a commit", async () => {
    // Act
    const head = await valueOf(headBy(printed(`${HEAD}\n`)));

    // Assert
    expect(head).toBe(HEAD);
  });

  it("is null where there's no such branch", async () => {
    // Act
    const head = await valueOf(headBy(ended(1, "")));

    // Assert
    expect(head).toBeNull();
  });

  it.each([
    [ended(128, "fatal: not a git repository\n"), "(exit 128): fatal: not a git repository"],
    [ended(1, "error: a lock\n"), "(exit 1): error: a lock"],
    [ended(128, ""), "(exit 128): it said nothing"],
  ])("fails in git's words for any other end, %#", async (end, words) => {
    // Act
    const asking = headBy(end);

    // Assert
    await expect(failureOf(asking)).resolves.toContain(`git ${HEAD_ASKED} failed ${words}`);
  });
});

describe("two commits merged", () => {
  it("have no conflict where git printed the tree alone", async () => {
    // Act
    const files = await valueOf(mergedBy(printed(`${TREE}\0`)));

    // Assert
    expect(files).toStrictEqual([]);
  });

  it("give each file that conflicts, an accent, a space or a new line in its name as it is", async () => {
    // Act
    const files = await valueOf(mergedBy(endedWith(1, `${TREE}\0docs/é t.md\0a\nb\0`, "")));

    // Assert
    expect(files).toStrictEqual(["docs/é t.md", "a\nb"]);
  });

  it.each([
    ["1 for a name it doesn't know", ended(1, "merge-tree: x - not something"), "(exit 1): merge-"],
    ["1 with nothing said", ended(1, ""), "(exit 1): it said nothing"],
    ["1 with no file", endedWith(1, `${TREE}\0`, ""), "(exit 1)"],
    ["0 with files", printed(`${TREE}\0a.md\0`), "(exit 0)"],
    ["0 with no tree", printed(""), "(exit 0)"],
    ["1 with files and no tree", endedWith(1, "a.md\0b.md\0", ""), "(exit 1)"],
    ["any other way", endedWith(128, `${TREE}\0a.md\0`, "fatal: bad"), "(exit 128): fatal: bad"],
  ])("fail, never an answer, ending %s", async (_how, end, words) => {
    // Act
    const asking = mergedBy(end);

    // Assert
    await expect(failureOf(asking)).resolves.toContain(`git merge-tree failed ${words}`);
  });
});
