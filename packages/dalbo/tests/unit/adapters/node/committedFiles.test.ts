import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { batchFiles, byteOrder, folderFilesAt } from "#src/adapters/node/committedFiles.ts";
import { filesOver } from "#tests/helpers/fakeFiles.ts";
import { codeOver } from "#tests/helpers/fakeCode.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { out, scripted } from "#tests/helpers/git/scriptedGit.ts";
import { commitSchema, type fileTextSchema } from "dalbo-facts";
import { CommitUnknownError } from "dalbo-version-control";

/**
 * `Code.filesAt` (slice-012f, answer 8): every file under a folder at a commit, by path in byte
 * order, the paths the repo's; a commit not there `COMMIT_UNKNOWN`. In git, in the scenarios'
 * `.code` folder, and the fake: one set of cases is cl-rv1's seam checks; these are the forms each.
 */

const HERE = path("/r");
const AT = commitSchema.parse("0123456789abcdef0123456789abcdef01234567");
const BOXES = path("sliks/messages");
const KNOWN = `rev-parse --verify --quiet ${AT}^{commit}`;
const LISTED = `ls-tree -r -z --name-only ${AT} -- ${BOXES}`;
const blob = (text: z.input<typeof fileTextSchema>) =>
  `${"a".repeat(40)} blob ${String(new TextEncoder().encode(text).length)}\n${text}\n`;

describe("filesAt in git", () => {
  it("reads every file under the folder in one batch, by path in byte order", async () => {
    // Arrange
    const one = "🐠 cl-vk7 → cl-rv1 [msg 1]: hi\n";
    const { code, seen } = scripted({
      [KNOWN]: out(`${AT}\n`),
      [LISTED]: out(`${BOXES}/b/msg-1.md\0${BOXES}/a/msg-2.md\0`),
      "cat-file --batch": out(blob("two\n") + blob(one)),
    });

    // Act, Assert
    expect(await code.filesAt(HERE, AT, BOXES)).toEqual([
      { path: `${BOXES}/a/msg-2.md`, text: "two\n" },
      { path: `${BOXES}/b/msg-1.md`, text: one },
    ]);
    expect(seen.at(-1)?.input).toBe(`${AT}:${BOXES}/a/msg-2.md\n${AT}:${BOXES}/b/msg-1.md\n`);
  });

  it("gives none for a folder the commit doesn't hold, with no batch asked", async () => {
    // Arrange
    const { code, seen } = scripted({ [KNOWN]: out(`${AT}\n`), [LISTED]: out("") });

    // Act, Assert
    expect(await code.filesAt(HERE, AT, BOXES)).toEqual([]);
    expect(seen).toHaveLength(2);
  });
});

describe("filesAt in git, where it can't be read", () => {
  it("is COMMIT_UNKNOWN for a commit git doesn't have", async () => {
    // Arrange
    const { code } = scripted({ [KNOWN]: out("", 1) });

    // Act, Assert
    await expect(code.filesAt(HERE, AT, BOXES)).rejects.toBeInstanceOf(CommitUnknownError);
  });

  it("throws with git's words when listing or reading fails", async () => {
    // Arrange
    const listing = scripted({ [KNOWN]: out(`${AT}\n`), [LISTED]: out("", 128, "bad tree\n") });

    // Act, Assert
    await expect(listing.code.filesAt(HERE, AT, BOXES)).rejects.toThrow("ls-tree failed: bad tree");

    // Arrange
    const reading = scripted({
      [KNOWN]: out(`${AT}\n`),
      [LISTED]: out(`${BOXES}/a.md\0`),
      "cat-file --batch": out("", 128, "bad blob\n"),
    });

    // Act, Assert
    await expect(reading.code.filesAt(HERE, AT, BOXES)).rejects.toThrow(
      "cat-file failed: bad blob",
    );
  });
});

describe("a batch's answer, cut", () => {
  it("throws where a path has no blob", () => {
    // Act, Assert
    expect(() => batchFiles([path("a.md")], "x missing\n")).toThrow("no blob for a.md");
    expect(() => batchFiles([path("a.md")], "")).toThrow("no blob for a.md");
  });
});

describe("byte order", () => {
  it("orders by bytes, a shorter prefix first", () => {
    // Act, Assert
    expect(["b", "a/z", "a", "B", "é"].toSorted(byteOrder)).toEqual(["B", "a", "a/z", "b", "é"]);
    expect(byteOrder("a", "a")).toBe(0);
  });
});

describe("filesAt from the scenarios' folder", () => {
  const CODE = path("/s.code");
  const filesAt = folderFilesAt(
    filesOver(
      new Map([
        [`${CODE}/${AT}/${BOXES}/b/msg-1.md`, "one\n"],
        [`${CODE}/${AT}/${BOXES}/a/msg-2.md`, "two\n"],
        [`${CODE}/${AT}/other.md`, "not under\n"],
      ]),
    ),
    CODE,
  );

  it("reads every file under the folder, its path the repo's, in byte order", async () => {
    // Act, Assert
    expect(await filesAt(HERE, AT, BOXES)).toEqual([
      { path: `${BOXES}/a/msg-2.md`, text: "two\n" },
      { path: `${BOXES}/b/msg-1.md`, text: "one\n" },
    ]);
  });

  it("gives none for a folder not there, and COMMIT_UNKNOWN for a commit with no folder", async () => {
    // Act, Assert
    expect(await filesAt(HERE, AT, path("nowhere"))).toEqual([]);

    // Arrange
    const other = commitSchema.parse("1111111111111111111111111111111111111111");

    // Act, Assert
    await expect(filesAt(HERE, other, BOXES)).rejects.toBeInstanceOf(CommitUnknownError);
  });
});

describe("filesAt in the fake", () => {
  const code = codeOver(
    { committed: { [AT]: { [`${BOXES}/b.md`]: "b", [`${BOXES}/a.md`]: "a", "x.md": "x" } } },
    [],
  );

  it("serves the commit's files under the folder, in byte order; another commit COMMIT_UNKNOWN", async () => {
    // Act, Assert
    expect(await code.filesAt(HERE, AT, BOXES)).toEqual([
      { path: `${BOXES}/a.md`, text: "a" },
      { path: `${BOXES}/b.md`, text: "b" },
    ]);

    // Arrange
    const other = commitSchema.parse("1111111111111111111111111111111111111111");

    // Act, Assert
    await expect(code.filesAt(HERE, other, BOXES)).rejects.toBeInstanceOf(CommitUnknownError);
  });
});
