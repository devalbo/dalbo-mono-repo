import { link, mkdir, readdir, readFile, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { folderPathSchema } from "dalbo-limits";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { Source } from "#tests/helpers/onFiles.ts";
import { aloneIn } from "#src/run/alone.ts";

/** One `move` or `rename` at a time in a checkout, by a real note (slice-064b, Design 11). */

const NOTE = "node_modules/.codemod-running";
/** More than any process's number here: a Mac's stop at 99998, and Linux's at 4194304. */
const NOBODY = "99999999";

const checkout = () => {
  const root = folderPathSchema.parse(tempFolder("alone-"));
  return { root, alone: aloneIn(root, link), notes: () => readdir(join(root, "node_modules")) };
};
const leftNote = async (text: Source) => {
  const { root, ...rest } = checkout();
  await mkdir(join(root, "node_modules"));
  await writeFile(join(root, NOTE), text);
  return { root, ...rest };
};

describe("one alone in its checkout", () => {
  it("has its process's number in the note while it runs, and no note after", async () => {
    // Arrange
    const { root, alone, notes } = checkout();

    // Act
    const during = await alone(() => readFile(join(root, NOTE), "utf8"));

    // Assert
    expect(during).toBe(String(process.pid));
    await expect(notes()).resolves.toStrictEqual([]);
  });

  it("takes its note away where the run throws", async () => {
    // Arrange
    const { alone, notes } = checkout();

    // Act
    const running = alone(() => Promise.reject(new Error("it fell over")));

    // Assert
    await expect(running).rejects.toThrow("it fell over");
    await expect(notes()).resolves.toStrictEqual([]);
  });
});

describe("two in one checkout", () => {
  it("begun together: one runs, and the other's told of it and runs nothing", async () => {
    // Arrange
    const { alone, notes } = checkout();
    const { promise: ended, resolve: end } = Promise.withResolvers<"ran">();
    const first = alone(() => ended);
    const second = alone(() => ended);

    // Act
    const told = await Promise.race([first, second]);
    end("ran");
    const both = await Promise.all([first, second]);

    // Assert
    const other = { refused: "another-is-running", note: NOTE, running: true };
    expect(told).toStrictEqual(other);
    expect(both).toContain("ran");
    expect(both).toContainEqual(other);
    await expect(notes()).resolves.toStrictEqual([]);
  });

  it("one after the other: both run", async () => {
    // Arrange
    const { alone } = checkout();
    await alone(() => Promise.resolve("first"));

    // Act
    const second = await alone(() => Promise.resolve("second"));

    // Assert
    expect(second).toBe("second");
  });
});

const NOTES = [
  { title: "whose process is gone", text: NOBODY, running: false },
  { title: "that says no number", text: "half", running: false },
  { title: "of one we may not signal", text: "1", running: true },
];

describe("a note that's there", () => {
  it.each(NOTES)("is told of a note $title, and leaves it there", async ({ text, running }) => {
    // Arrange
    const { root, alone } = await leftNote(text);

    // Act
    const told = await alone(() => Promise.reject(new Error("it ran")));

    // Assert
    expect(told).toStrictEqual({ refused: "another-is-running", note: NOTE, running });
    await expect(readFile(join(root, NOTE), "utf8")).resolves.toBe(text);
  });

  it("takes a note that's gone once it's looked at for one that was there a moment ago", async () => {
    // Arrange
    const { root, alone } = checkout();
    await mkdir(join(root, "node_modules"));
    await symlink("gone", join(root, NOTE));

    // Act
    const told = await alone(() => Promise.reject(new Error("it ran")));

    // Assert
    expect(told).toStrictEqual({ refused: "another-is-running", note: NOTE, running: true });
  });

  it("falls over, and runs nothing, where the note can't be read at all", async () => {
    // Arrange
    const { root, alone } = checkout();
    await mkdir(join(root, NOTE), { recursive: true });

    // Act
    const running = alone(() => Promise.resolve("ran"));

    // Assert
    await expect(running).rejects.toThrow("EISDIR");
  });
});

describe("a note that can't be made", () => {
  it("falls over, and leaves nothing, where that's for another reason than one being there", async () => {
    // Arrange
    const { root, notes } = checkout();
    const alone = aloneIn(root, () => Promise.reject(new Error("a full disk")));

    // Act
    const running = alone(() => Promise.resolve("ran"));

    // Assert
    await expect(running).rejects.toThrow("a full disk");
    await expect(notes()).resolves.toStrictEqual([]);
  });
});
