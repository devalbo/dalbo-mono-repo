import { commitSchema, filePathSchema, type fileTextSchema } from "dalbo-facts";
import { CommitUnknownError } from "dalbo-version-control";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { filesAt } from "dalbo-version-control-git";
import { ended, printed, scripted } from "#tests/helpers/scriptedGit.ts";

/** Every file under a folder at a commit (slice-012f, answer 8): by path in byte order, in one batch. */

const HERE = filePathSchema.parse("/r");
const AT = commitSchema.parse("0123456789abcdef0123456789abcdef01234567");
const BOXES = filePathSchema.parse("sliks/messages");
const KNOWN = `rev-parse --verify --quiet ${AT}^{commit}`;
const LISTED = `ls-tree -r -z --name-only ${AT} -- ${BOXES}`;
const BATCH = "cat-file --batch";
const ONE = { [KNOWN]: printed(`${AT}\n`), [LISTED]: printed(`${BOXES}/a.md\0`) };

const blob = (text: z.input<typeof fileTextSchema>) =>
  `${"a".repeat(40)} blob ${String(new TextEncoder().encode(text).length)}\n${text}\n`;
const askedOf = (script: Parameters<typeof scripted>[0]) =>
  filesAt(scripted(script).runner)(HERE, AT, BOXES);

describe("the files under a folder at a commit", () => {
  it("are read in one batch, by path in byte order, cut by bytes and not by characters", async () => {
    // Arrange
    const long = "🐠 cl-vk7 → cl-rv1 [msg 1]: hi\n";
    const { runner, seen } = scripted({
      ...ONE,
      [LISTED]: printed(`${BOXES}/b/msg-1.md\0${BOXES}/a/msg-2.md\0`),
      [BATCH]: printed(blob(long) + blob("two\n")),
    });

    // Act
    const files = await filesAt(runner)(HERE, AT, BOXES);

    // Assert
    expect(files).toStrictEqual([
      { path: `${BOXES}/a/msg-2.md`, text: long },
      { path: `${BOXES}/b/msg-1.md`, text: "two\n" },
    ]);
    expect(seen.at(-1)?.input).toBe(`${AT}:${BOXES}/a/msg-2.md\n${AT}:${BOXES}/b/msg-1.md\n`);
  });

  it("are none for a folder the commit doesn't hold, with no batch asked", async () => {
    // Arrange
    const { runner, seen } = scripted({ ...ONE, [LISTED]: printed("") });

    // Act
    const files = await filesAt(runner)(HERE, AT, BOXES);

    // Assert
    expect(files).toStrictEqual([]);
    expect(seen).toHaveLength(2);
  });
});

describe("the files at a commit that can't be read", () => {
  it("are a commit that's unknown, where git hasn't it", async () => {
    // Act
    const asking = askedOf({ [KNOWN]: ended(1, "") });

    // Assert
    await expect(asking).rejects.toStrictEqual(new CommitUnknownError(AT));
  });

  it.each([
    [{ ...ONE, [LISTED]: ended(128, "bad tree\n") }, `git ${LISTED} failed (exit 128): bad tree`],
    [
      { ...ONE, [BATCH]: ended(128, "bad blob\n") },
      "git cat-file --batch failed (exit 128): bad blob",
    ],
    [{ ...ONE, [BATCH]: printed("x missing\n") }, "no blob for sliks/messages/a.md"],
    [{ ...ONE, [BATCH]: printed("") }, "no blob for sliks/messages/a.md"],
  ])("are a throw, in git's words, %#", async (script, words) => {
    // Act
    const asking = askedOf(script);

    // Assert
    await expect(asking).rejects.toThrow(words);
  });
});
