import { filePathSchema } from "dalbo-facts";
import { gitConflicts } from "dalbo-version-control-git/node";
import { describe, expect, it } from "vitest";
import { commandsOf, ended, printed, scripted } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** What a stopped merge has in conflict, from git's list of it as git 2.50.1 prints it (src/conflicts/inConflict.ts). */

const HERE = filePathSchema.parse("/r/in");
const [OURS, THEIRS, BASE] = ["1".repeat(40), "2".repeat(40), "3".repeat(40)];
const [WAS, US, THEM] = ["a".repeat(40), "b".repeat(40), "c".repeat(40)];
const LIST = "ls-files -z --unmerged --full-name -- :(top)";
const MOVES = "diff-tree -r -z -M --diff-filter=R --name-status --no-relative";
const MERGING = {
  "rev-parse --verify --quiet HEAD": printed(OURS),
  "rev-parse --verify --quiet MERGE_HEAD": printed(THEIRS),
  [`merge-base ${OURS} ${THEIRS}`]: printed(`${BASE}\n`),
  [`${MOVES} ${BASE} ${OURS}`]: printed(""),
  [`${MOVES} ${BASE} ${THEIRS}`]: printed(""),
  [`cat-file blob ${WAS}`]: printed("was\n"),
  [`cat-file blob ${US}`]: printed("us\n"),
  [`cat-file blob ${THEM}`]: printed("them\n"),
};
const asked = (script: Parameters<typeof scripted>[0]) =>
  gitConflicts(scripted({ ...MERGING, ...script }).runner).inConflict(HERE);

type Text = Parameters<typeof printed>[0];
/** The list as git prints it, each line ended by a NUL. */
const listOf = (...lines: readonly Text[]): Text => lines.map((line) => `${line}\0`).join("");
/** The list's three lines for a file, each side's text its own. */
const allThree = (file: Text): Text =>
  listOf(`100644 ${WAS} 1\t${file}`, `100755 ${US} 2\t${file}`, `100644 ${THEM} 3\t${file}`);

describe("a file both sides changed", () => {
  it("is given as it was and as each side has it", async () => {
    // Act, Assert
    await expect(
      valueOf(asked({ [LIST]: printed(allThree("odd\tname\n.txt")) })),
    ).resolves.toStrictEqual([
      {
        file: "odd\tname\n.txt",
        versions: {
          base: { path: "odd\tname\n.txt", text: "was\n" },
          ours: { path: "odd\tname\n.txt", text: "us\n" },
          theirs: { path: "odd\tname\n.txt", text: "them\n" },
        },
      },
    ]);
  });

  it.each([
    ["theirs", THEIRS, ["old.txt", "old.txt", "new.txt"]],
    ["ours", OURS, ["old.txt", "new.txt", "old.txt"]],
  ])("has the name each side has for it, where %s moved it", async (_side, mover, names) => {
    // Act
    const found = await valueOf(
      asked({
        [LIST]: printed(allThree("new.txt")),
        [`${MOVES} ${BASE} ${mover}`]: printed("R079\0old.txt\0new.txt\0R100\0x\0y\0"),
      }),
    );

    // Assert
    const versions = found?.map((each) => each.versions);
    expect(versions).toMatchObject([
      { base: { path: names[0] }, ours: { path: names[1] }, theirs: { path: names[2] } },
    ]);
  });
});

describe("a file that can't be merged by line", () => {
  it.each([
    ["one side has taken it away", [`100644 ${WAS} 1\ta`, `100644 ${THEM} 3\ta`]],
    ["each side made it, and it wasn't there before", [`100644 ${US} 2\ta`, `100644 ${THEM} 3\ta`]],
    [
      "it's another repo inside this one",
      [`160000 ${WAS} 1\ta`, `160000 ${US} 2\ta`, `160000 ${THEM} 3\ta`],
    ],
    ["one side made it a link", [`100644 ${WAS} 1\ta`, `120000 ${US} 2\ta`, `100644 ${THEM} 3\ta`]],
  ])("is named with no versions, where %s", async (_why, lines) => {
    // Arrange
    const list = printed(listOf(...lines));

    // Act, Assert
    await expect(valueOf(asked({ [LIST]: list }))).resolves.toStrictEqual([
      { file: "a", versions: null },
    ]);
  });
});

describe("a merge that has stopped", () => {
  it("has none in conflict once each is settled, which isn't that no merge is stopped", async () => {
    // Act, Assert
    await expect(valueOf(asked({ [LIST]: printed("") }))).resolves.toStrictEqual([]);
  });

  it("is told of where the two sides never met, with nothing moved", async () => {
    // Act
    const found = asked({
      [`merge-base ${OURS} ${THEIRS}`]: ended(1, ""),
      [LIST]: printed(listOf(`100644 ${US} 2\ta`, `100644 ${THEM} 3\ta`)),
    });

    // Assert
    await expect(valueOf(found)).resolves.toStrictEqual([{ file: "a", versions: null }]);
  });
});

describe("a folder with no merge stopped in it", () => {
  it("has null, and its list isn't asked for", async () => {
    // Arrange
    const git = scripted({
      ...MERGING,
      "rev-parse --verify --quiet MERGE_HEAD": ended(1, ""),
    });

    // Act, Assert
    await expect(valueOf(gitConflicts(git.runner).inConflict(HERE))).resolves.toBeNull();
    expect(commandsOf(git)).toHaveLength(2);
  });

  it("fails in no repo, and never null", async () => {
    // Act
    const found = asked({
      "rev-parse --verify --quiet HEAD": ended(128, "fatal: not a git repository"),
    });

    // Assert
    await expect(failureOf(found)).resolves.toContain("fatal: not a git repository");
  });
});

describe("a list that git can't read", () => {
  it("fails, and never none in conflict", async () => {
    // Act, Assert
    await expect(
      failureOf(asked({ [LIST]: ended(128, "fatal: index file corrupt") })),
    ).resolves.toContain("fatal: index file corrupt");
  });
});
