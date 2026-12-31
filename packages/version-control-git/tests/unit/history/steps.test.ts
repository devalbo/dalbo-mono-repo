import { commitSchema, filePathSchema } from "dalbo-facts";
import { gitHistory } from "dalbo-version-control-git";
import { describe, expect, it } from "vitest";
import { ended, printed, scripted } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** Commits with all they say, and a line's own steps, from git's log as git 2.50.1 prints it. */

const HERE = filePathSchema.parse("/r");
const [ONE, TWO, THREE] = [
  commitSchema.parse("1".repeat(40)),
  commitSchema.parse("2".repeat(40)),
  commitSchema.parse("3".repeat(40)),
];

describe("what one commit has and another hasn't", () => {
  const ASKED = `--no-replace-objects log -z --no-show-signature --encoding=UTF-8 --format=%H%n%B ${ONE}..${THREE} --`;

  it("is each commit with all it says, newest first", async () => {
    // Arrange
    const said = `${THREE}\nthree\n\nand more\n\0${TWO}\n\0`;
    const { runner } = scripted({ [ASKED]: printed(said) });

    // Act
    const found = await valueOf(gitHistory(runner).said(HERE, ONE, THREE));

    // Assert
    expect(found).toStrictEqual([
      { commit: THREE, message: "three\n\nand more\n" },
      { commit: TWO, message: "" },
    ]);
  });

  it("fails where git did, never none", async () => {
    // Act
    const asked = gitHistory(scripted({ [ASKED]: ended(128, "fatal: bad") }).runner).said(
      HERE,
      ONE,
      THREE,
    );

    // Assert
    await expect(failureOf(asked)).resolves.toContain("fatal: bad");
  });
});

describe("a folder's own line", () => {
  const LOG =
    "--no-replace-objects -c log.showRoot=true log -z --no-show-signature --encoding=UTF-8 --first-parent --diff-merges=first-parent --no-renames --no-relative --ignore-submodules=none --name-only --format=%x00/%H %P%x00 %B%x00";

  it("is its steps, newest first, each with its parents, all it says and what it changed", async () => {
    // Arrange
    const nothing = `\0/${THREE} ${TWO}\0 /not a commit\n\0\0`;
    const merge = `\0/${TWO} ${ONE} ${THREE}\0 merge: a\n\0\0\na.md\0odd/n\nl.ts\0`;
    const first = `\0/${ONE} \0 \0\0\n.gitignore\0`;
    const { runner } = scripted({ [`${LOG} HEAD --`]: printed(nothing + merge + first) });

    // Act
    const steps = await valueOf(gitHistory(runner).steps(HERE, null));

    // Assert
    expect(steps).toStrictEqual([
      { commit: THREE, parents: [TWO], message: "/not a commit\n", files: [] },
      {
        commit: TWO,
        parents: [ONE, THREE],
        message: "merge: a\n",
        files: ["a.md", "odd/n\nl.ts"],
      },
      { commit: ONE, parents: [], message: "", files: [".gitignore"] },
    ]);
  });

  it("is what came after a commit, and none where nothing did", async () => {
    // Arrange
    const { runner } = scripted({ [`${LOG} ${TWO}..HEAD --`]: printed("") });

    // Act
    const steps = await valueOf(gitHistory(runner).steps(HERE, TWO));

    // Assert
    expect(steps).toStrictEqual([]);
  });
});
