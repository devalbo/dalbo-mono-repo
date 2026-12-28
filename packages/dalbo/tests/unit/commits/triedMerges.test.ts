import { type ShownWords, shownWords } from "dalbo-brands";
import { branchNameSchema, commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { ProcessOutput, Tool, ToolInput } from "#src/adapters/ports.ts";
import { gitTriedMerges } from "#src/commits/triedMerges.ts";
import { noProcesses, out } from "#tests/helpers/git/scriptedGit.ts";

/** slice-048: each way git ends when it's asked for a branch's head, or whether two commits merge. */

const AT = filePathSchema.parse("/repo");
const BRANCH = branchNameSchema.parse("slice-001-first");
const ONTO = commitSchema.parse("a".repeat(40));
const HEAD = commitSchema.parse("b".repeat(40));
const TREE = "c".repeat(40);

/** git ending so, and the one command it's asked. */
const git = (answer: ProcessOutput) => {
  const asked: (readonly (Tool | ShownWords | FilePath | ToolInput | null)[])[] = [];
  const merges = gitTriedMerges({
    ...noProcesses(),
    run: (tool, args, cwd, input) => {
      asked.push([tool, shownWords(args.join(" ")), cwd, input ?? null]);
      return Promise.resolve(answer);
    },
  });
  return { merges, asked };
};

describe("a branch's head", () => {
  it("is asked for as a branch, and as a commit", async () => {
    // Arrange
    const { merges, asked } = git(out(`${HEAD}\n`));

    // Act
    const head = await merges.headOf(AT, BRANCH);

    // Assert
    expect(head).toBe(HEAD);
    expect(asked).toEqual([
      ["git", "rev-parse --quiet --verify refs/heads/slice-001-first^{commit}", AT, null],
    ]);
  });

  it("is null where there's no such branch", async () => {
    // Arrange
    const { merges } = git(out("", 1));

    // Act
    const head = await merges.headOf(AT, BRANCH);

    // Assert
    expect(head).toBeNull();
  });

  it.each([
    [out("", 128, "fatal: not a git repository\n"), "(exit 128): fatal: not a git repository"],
    [out("", 1, "error: a lock\n"), "(exit 1): error: a lock"],
    [out("", 128), "(exit 128): it said nothing"],
  ])("is a throw in git's words for any other end, %#", async (answer, words) => {
    // Arrange
    const { merges } = git(answer);

    // Act
    const asking = merges.headOf(AT, BRANCH);

    // Assert
    await expect(asking).rejects.toThrow(`git rev-parse failed ${words}`);
  });
});

/** Ends that say neither: never read as a conflict, nor as none. */
const NO_ANSWER = [
  {
    ending: "with a name it doesn't know, 1 too",
    answer: out("", 1, "merge-tree: x - not something we can merge"),
    words: "(exit 1): merge-tree: x",
  },
  { ending: "1 with nothing said", answer: out("", 1), words: "(exit 1): it said nothing" },
  { ending: "1 with no file", answer: out(`${TREE}\0`, 1), words: "(exit 1)" },
  { ending: "0 with files", answer: out(`${TREE}\0a.md\0`), words: "(exit 0)" },
  { ending: "0 with no tree", answer: out(""), words: "(exit 0)" },
  { ending: "1 with files and no tree", answer: out("a.md\0b.md\0", 1), words: "(exit 1)" },
  {
    ending: "any other way",
    answer: out(`${TREE}\0a.md\0`, 128, "fatal: bad object"),
    words: "(exit 128): fatal: bad object",
  },
];

describe("two commits merged", () => {
  it("is asked with nothing to be read but the names, whole", async () => {
    // Arrange
    const { merges, asked } = git(out(`${TREE}\0`));

    // Act
    const files = await merges.between(AT, ONTO, HEAD);

    // Assert
    expect(files).toEqual([]);
    expect(asked).toEqual([
      ["git", `merge-tree --write-tree -z --name-only --no-messages ${ONTO} ${HEAD}`, AT, null],
    ]);
  });

  it("gives each file that conflicts, an accent, a space or a new line in its name as it is", async () => {
    // Arrange
    const { merges } = git(out(`${TREE}\0docs/é t.md\0a\nb\0`, 1));

    // Act
    const files = await merges.between(AT, ONTO, HEAD);

    // Assert
    expect(files).toEqual(["docs/é t.md", "a\nb"]);
  });

  it.each(NO_ANSWER)("is a throw, never an answer, ending $ending", async ({ answer, words }) => {
    // Arrange
    const { merges } = git(answer);

    // Act
    const asking = merges.between(AT, ONTO, HEAD);

    // Assert
    await expect(asking).rejects.toThrow(`git merge-tree failed ${words}`);
  });
});
