import { valueOf } from "dalbo-version-control/shared-test";
import { describe, expect, it } from "vitest";
import { folderFilesAt } from "#src/adapters/node/committedFiles.ts";
import { filesOver } from "#tests/helpers/fakeFiles.ts";
import { versionsOver } from "#tests/helpers/fakeCode.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { commitSchema } from "dalbo-facts";

/**
 * `History.filesAt` (slice-012f, answer 8): every file under a folder at a commit, by path in byte
 * order, the paths the repo's; a commit not there `commit-unknown`. In the scenarios' `.code` folder, and the fake; in git,
 * it's `dalbo-version-control-git`'s (slice-066). One set of cases for all three is cl-rv1's seam checks.
 */

const HERE = path("/r");
const AT = commitSchema.parse("0123456789abcdef0123456789abcdef01234567");
const BOXES = path("sliks/messages");

describe("filesAt from the scenarios' folder", () => {
  const CODE = path("/s.code");
  const filesAt = folderFilesAt(
    filesOver(
      new Map([
        [`${CODE}/${AT}/${BOXES}/b/msg-1.md`, "one\n"],
        [`${CODE}/${AT}/${BOXES}/a/msg-2.md`, "two\n"],
        [`${CODE}/${AT}/other.md`, "not under\n"],
      ]),
      [],
      {},
      new Map(),
    ),
    CODE,
  );

  it("reads every file under the folder, its path the repo's, in byte order", async () => {
    // Act, Assert
    await expect(valueOf(filesAt(HERE, AT, BOXES))).resolves.toStrictEqual([
      { path: `${BOXES}/a/msg-2.md`, text: "two\n" },
      { path: `${BOXES}/b/msg-1.md`, text: "one\n" },
    ]);
  });

  it("gives none for a folder not there, and `commit-unknown` for a commit with no folder", async () => {
    // Act, Assert
    await expect(valueOf(filesAt(HERE, AT, path("nowhere")))).resolves.toStrictEqual([]);

    // Arrange
    const other = commitSchema.parse("1111111111111111111111111111111111111111");

    // Act, Assert
    await expect(filesAt(HERE, other, BOXES)).resolves.toStrictEqual({
      is: "commit-unknown",
      commit: other,
    });
  });
});

describe("filesAt in the fake", () => {
  const { history } = versionsOver(
    { committed: { [AT]: { [`${BOXES}/b.md`]: "b", [`${BOXES}/a.md`]: "a", "x.md": "x" } } },
    [],
  );

  it("serves the commit's files under the folder, in byte order; another commit ends the command", async () => {
    // Act, Assert
    await expect(history.filesAt(HERE, AT, BOXES)).resolves.toStrictEqual([
      { path: `${BOXES}/a.md`, text: "a" },
      { path: `${BOXES}/b.md`, text: "b" },
    ]);

    // Arrange
    const other = commitSchema.parse("1111111111111111111111111111111111111111");

    // Act, Assert
    await expect(history.filesAt(HERE, other, BOXES)).rejects.toThrow(`no commit ${other} here`);
  });
});
