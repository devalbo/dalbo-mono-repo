import { commitSchema, filePathSchema, type fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { gitHistory } from "dalbo-version-control-git";
import { ended, printed, scripted } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** Every file under a folder at a commit (slice-012f, answer 8): by path in byte order, in one batch. */

const HERE = filePathSchema.parse("/r");
const AT = commitSchema.parse("0123456789abcdef0123456789abcdef01234567");
const BOXES = filePathSchema.parse("sliks/messages");
const KNOWN = `--no-replace-objects rev-parse --verify --quiet ${AT}^{commit}`;
const LISTED = `--no-replace-objects ls-tree -r -z --full-tree ${AT} -- ${BOXES}`;
const ALL = `--no-replace-objects ls-tree -r -z --full-tree ${AT}`;
const BATCH = "--no-replace-objects cat-file --batch -z";
/** A file, as `ls-tree -z` has it. */
const listed = (path: z.input<typeof filePathSchema>) => `100644 blob ${"a".repeat(40)}\t${path}\0`;
/** A repo inside this one, whose files are its own. */
const INSIDE = `160000 commit ${"b".repeat(40)}\t${BOXES}/another\0`;
const ONE = { [KNOWN]: printed(`${AT}\n`), [LISTED]: printed(listed(`${BOXES}/a.md`)) };

const blob = (text: z.input<typeof fileTextSchema>) =>
  `${"a".repeat(40)} blob ${String(new TextEncoder().encode(text).length)}\n${text}\n`;
const askedOf = (script: Parameters<typeof scripted>[0]) =>
  gitHistory(scripted(script).runner).filesAt(HERE, AT, BOXES);

describe("the files under a folder at a commit", () => {
  it("are read in one batch, by path in byte order, cut by bytes and not by characters", async () => {
    // Arrange
    const long = "🐠 cl-vk7 → cl-rv1 [msg 1]: hi\n";
    const { runner, seen } = scripted({
      ...ONE,
      [LISTED]: printed(listed(`${BOXES}/b/msg-1.md`) + listed(`${BOXES}/a/msg-2.md`) + INSIDE),
      [BATCH]: printed(blob(long) + blob("two\n")),
    });

    // Act
    const files = await valueOf(gitHistory(runner).filesAt(HERE, AT, BOXES));

    // Assert
    expect(files).toStrictEqual([
      { path: `${BOXES}/a/msg-2.md`, text: long },
      { path: `${BOXES}/b/msg-1.md`, text: "two\n" },
    ]);
    expect(seen.at(-1)?.input).toBe(`${AT}:${BOXES}/a/msg-2.md\0${AT}:${BOXES}/b/msg-1.md\0`);
  });

  it("are none for a folder the commit doesn't hold, with no batch asked", async () => {
    // Arrange
    const { runner, seen } = scripted({ ...ONE, [LISTED]: printed("") });

    // Act
    const files = await valueOf(gitHistory(runner).filesAt(HERE, AT, BOXES));

    // Assert
    expect(files).toStrictEqual([]);
    expect(seen).toHaveLength(2);
  });
});

describe("the files at a commit that can't be read", () => {
  it("are a commit that's unknown, where git hasn't it", async () => {
    // Act
    const asked = await askedOf({ [KNOWN]: ended(1, "") });

    // Assert
    expect(asked).toStrictEqual({ is: "commit-unknown", commit: AT });
  });

  it.each([
    [{ ...ONE, [LISTED]: ended(128, "bad tree\n") }, `git ${LISTED} failed (exit 128): bad tree`],
    [
      { ...ONE, [BATCH]: ended(128, "bad blob\n") },
      "git --no-replace-objects cat-file --batch -z failed (exit 128): bad blob",
    ],
    [{ ...ONE, [BATCH]: printed("") }, "no blob for sliks/messages/a.md"],
    [
      { ...ONE, [BATCH]: printed(`${AT}:${BOXES}/a.md missing\n`) },
      "no blob for sliks/messages/a.md",
    ],
  ])("fail, in git's words, %#", async (script, words) => {
    // Act
    const asking = askedOf(script);

    // Assert
    await expect(failureOf(asking)).resolves.toContain(words);
  });
});

const paths = ["b.md", "none\nhere.md", "a.md"].map((path) => filePathSchema.parse(path));
const asking = (batch: ReturnType<typeof printed>) => {
  const { runner, seen } = scripted({
    [KNOWN]: printed(`${AT}\n`),
    [BATCH]: batch,
    [ALL]: printed(listed("b.md") + listed("a.md")),
  });
  return { seen, asked: gitHistory(runner).textsAt(HERE, AT, paths) };
};

describe("some files' texts at a commit", () => {
  it("are in the order asked, null for one that wasn't there, a line end in its name as it is", async () => {
    // Arrange
    const { asked, seen } = asking(
      printed(`${blob("bé\n")}${AT}:none\nhere.md missing\n${blob("")}`),
    );

    // Act
    const found = await valueOf(asked);

    // Assert
    expect(found).toStrictEqual(["bé\n", null, ""]);
    expect(seen.map(({ input }) => input)).toStrictEqual([
      null,
      `${AT}:b.md\0${AT}:none\nhere.md\0${AT}:a.md\0`,
      null,
    ]);
  });

  it("are none where none is asked for, and nothing is read", async () => {
    // Arrange
    const { runner, seen } = scripted({ [KNOWN]: printed(`${AT}\n`) });

    // Act
    const found = await valueOf(gitHistory(runner).textsAt(HERE, AT, []));

    // Assert
    expect(found).toStrictEqual([]);
    expect(seen).toHaveLength(1);
  });
});

describe("some files' texts at a commit, where one can't be read", () => {
  it("fail where one's listed there and the repo has lost its text, and are never null for it", async () => {
    // Arrange
    const { asked } = asking(
      printed(`${blob("bé\n")}${AT}:none\nhere.md missing\n${AT}:a.md missing\n`),
    );

    // Act
    const failed = await failureOf(asked);

    // Assert
    expect(failed).toBe("git cat-file: no blob for a.md");
  });

  it.each([
    ["a folder", printed(`${"c".repeat(40)} tree 33\n…\n`)],
    ["a file whose bytes are no text", printed(`${"c".repeat(40)} blob 1\n\uFFFD\n`)],
  ])("fail for %s, never a text cut wrong", async (_what, batch) => {
    // Act
    const { asked } = asking(batch);

    // Assert
    await expect(failureOf(asked)).resolves.toContain("no blob for b.md");
  });
});
