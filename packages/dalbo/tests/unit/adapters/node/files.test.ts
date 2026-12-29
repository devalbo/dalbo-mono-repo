import { mkdir, readFile, realpath, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { nodeFiles } from "#src/adapters/node/files.ts";
import { fileTextSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { path } from "#tests/helpers/fakeContext.ts";

describe("nodeFiles", () => {
  it("reads a file, and says whether one is there", async () => {
    // Arrange
    const folder = tempFolder("dalbo-files-");
    const file = path(join(folder, "a.txt"));

    // Act, Assert
    expect(await nodeFiles.exists(file)).toBe(false);

    // Arrange
    await writeFile(file, "one");

    // Act, Assert
    expect(await nodeFiles.exists(file)).toBe(true);
    expect(await nodeFiles.readText(file)).toBe("one");
  });

  it("follows a link to where it points, and makes a path absolute where there's none", async () => {
    // Arrange
    const folder = tempFolder("dalbo-files-");
    await mkdir(join(folder, "real"));
    await symlink(join(folder, "real"), join(folder, "link"));
    const real = await realpath(join(folder, "real"));

    // Act, Assert
    expect(await nodeFiles.realPath(path(join(folder, "link", "..", "link")))).toBe(real);
    expect(await nodeFiles.realPath(path(join(folder, "none", "..", "nor")))).toBe(
      join(folder, "nor"),
    );
  });
});

describe("nodeFiles, writing", () => {
  it("writes a file, making its folders", async () => {
    // Arrange
    const folder = tempFolder("dalbo-files-");
    const file = path(join(folder, "made", "here", "b.md"));

    // Act
    await nodeFiles.writeText(file, fileTextSchema.parse("two"));

    // Assert
    expect(await nodeFiles.readText(file)).toBe("two");
  });

  it("writes bytes to a new file, making its folders, and refuses one there", async () => {
    // Arrange
    const folder = tempFolder("dalbo-files-");
    const file = path(join(folder, "zips", "facts.zip"));

    // Act
    await nodeFiles.writeBytes(file, new Uint8Array([0x50, 0x4b]));

    // Assert
    expect(await readFile(file)).toEqual(Buffer.from([0x50, 0x4b]));

    // Act, Assert
    await expect(nodeFiles.writeBytes(file, new Uint8Array([1]))).rejects.toThrow(/EEXIST/u);
    expect(await readFile(file)).toEqual(Buffer.from([0x50, 0x4b]));
    expect(await nodeFiles.readBytes(file)).toEqual(new Uint8Array([0x50, 0x4b]));
  });
});

describe("nodeFiles, for the pending file (slice-013a)", () => {
  it("writes, making the file's folders; renames; removes, and nothing when it's gone", async () => {
    // Arrange
    const folder = tempFolder("dalbo-pending-");
    const file = path(join(folder, "pending", "rows.jsonl"));
    await nodeFiles.writeText(file, fileTextSchema.parse("one\n"));
    const aside = path(`${file}.aside`);

    // Act
    await nodeFiles.rename(file, aside);

    // Assert
    expect(await nodeFiles.exists(file)).toBe(false);
    expect(await nodeFiles.readText(aside)).toBe("one\n");

    // Act
    await nodeFiles.remove(aside);
    await nodeFiles.remove(aside);

    // Assert
    expect(await nodeFiles.exists(aside)).toBe(false);

    // Act, Assert
    await expect(nodeFiles.rename(file, aside)).rejects.toThrow(/ENOENT/u);
  });

  it("lists a folder's files, whole paths, none for no folder; and says which is a folder (slice-012b)", async () => {
    // Arrange
    const folder = tempFolder("dalbo-pending-");
    const pending = path(join(folder, "listed"));
    await nodeFiles.writeText(path(join(pending, "a.jsonl")), fileTextSchema.parse("a\n"));

    // Act, Assert
    expect(await nodeFiles.list(pending)).toEqual([join(pending, "a.jsonl")]);
    expect(await nodeFiles.list(path(join(folder, "none")))).toEqual([]);
    expect(await nodeFiles.isFolder(pending)).toBe(true);
    expect(await nodeFiles.isFolder(path(join(pending, "a.jsonl")))).toBe(false);
    expect(await nodeFiles.isFolder(path(join(folder, "none")))).toBe(false);
  });
});
