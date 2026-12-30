import { type ShownWords, shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import type { Landed } from "#src/adapters/ports.ts";
import type { BuiltFrom } from "#src/workspace/shipped/build.contract.ts";
import { ownFolderSchema } from "#src/workspace/shipped/ownFolders.ts";
import { type BuiltFile, builtFromOf, contentOf } from "#src/workspace/shipped/made.ts";

/** slice-045b, Designs 5 and 9: what a build holds as one hash, and where what it was built from stands. */

const bytes = (text: Parameters<TextEncoder["encode"]>[0]) => new TextEncoder().encode(text);
const file = (
  path: z.input<typeof filePathSchema>,
  text: Parameters<typeof bytes>[0],
): BuiltFile => ({
  path: filePathSchema.parse(path),
  bytes: bytes(text),
});
const APP = file("app/bin/dalbo.mjs", 'print("no slices")');
const LABELS = file("defaults/labels.json", "{}");
const MIGRATION = file("app/bin/migrations/1/migration.sql", "CREATE TABLE a");
const FILES = [APP, LABELS, MIGRATION];
const LOCKFILE = bytes("zod: 4.6.7");

describe("a build's content", { tags: ["slice:045b"] }, () => {
  it("is the same for the same files, in whatever order they're listed", async () => {
    // Arrange
    const listed = await contentOf(FILES, LOCKFILE);

    // Act
    const other = await contentOf(FILES.toReversed(), LOCKFILE);

    // Assert
    expect(other).toBe(listed);
    expect(listed).toMatch(/^[0-9a-f]{64}$/u);
  });

  it.for<[ShownWords, readonly BuiltFile[], BuiltFile["bytes"]]>([
    [
      shownWords("a printed word"),
      [file(APP.path, 'print("no slice")'), LABELS, MIGRATION],
      LOCKFILE,
    ],
    [shownWords("a file of defaults/"), [APP, file(LABELS.path, "[]"), MIGRATION], LOCKFILE],
    [shownWords("a migration"), [APP, LABELS, file(MIGRATION.path, "CREATE TABLE b")], LOCKFILE],
    [shownWords("a file's name"), [APP, file("defaults/label.json", "{}"), MIGRATION], LOCKFILE],
    [shownWords("a file gone"), [APP, LABELS], LOCKFILE],
    [
      shownWords("two files' text changed about"),
      [file(APP.path, "{}"), file(LABELS.path, 'print("no slices")'), MIGRATION],
      LOCKFILE,
    ],
    [shownWords("the lockfile"), FILES, bytes("zod: 4.6.8")],
  ])("is another with %s changed", async ([, files, lockfile]) => {
    // Arrange
    const before = await contentOf(FILES, LOCKFILE);

    // Act, Assert
    await expect(contentOf(files, lockfile)).resolves.not.toBe(before);
  });
});

const CHANGED: Landed = {
  is: "not-landed",
  why: "changes",
  folder: ownFolderSchema.parse("packages/facts"),
};

describe("where what's built stands", { tags: ["slice:045b"] }, () => {
  it.for<[Landed, boolean, BuiltFrom | null]>([
    [{ is: "landed" }, true, "landed"],
    [{ is: "landed" }, false, "uncommitted"],
    [CHANGED, true, "uncommitted"],
    [{ is: "not-landed", why: "commit" }, true, "not-on-main"],
    [{ is: "not-a-checkout" }, true, null],
  ])("%o, its lockfile committed %s: %s", ([landed, lockfile, from]) => {
    // Arrange, Act, Assert
    expect(builtFromOf(landed, lockfile)).toBe(from);
  });
});
