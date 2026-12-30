import { chmodSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { nodeFileOps } from "#src/adapters/node/fileOps.ts";
import { fileTextSchema } from "dalbo-facts";
import { type JsonPath, jsonPathSchema } from "dalbo-store-json";
import { scratchFolder } from "dalbo-facts/shared-test";

/** A new folder's own paths, each by its parts. */
const placed = () => {
  const { folder } = scratchFolder();
  return (...parts: Readonly<Parameters<typeof join>>): JsonPath =>
    jsonPathSchema.parse(join(folder, ...parts));
};
const text = (words: z.input<typeof fileTextSchema>) => fileTextSchema.parse(words);

describe("Node's file operations, writing (Design 11)", () => {
  it("appends, making the file and its folders, and reads it back", async () => {
    // Arrange
    const at = placed();
    const log = at("slices", "slice-1", "slice.log.jsonl");

    // Act
    await nodeFileOps.append(log, text("one\n"));
    await nodeFileOps.append(log, text("two\n"));

    // Assert
    await expect(nodeFileOps.read(log)).resolves.toBe("one\ntwo\n");
  });

  it("writes a file whole, over what it held", async () => {
    // Arrange
    const at = placed();
    const journal = at("journal.jsonl");

    // Act
    await nodeFileOps.writeWhole(journal, text("a long first\n"));
    await nodeFileOps.writeWhole(journal, text("b\n"));

    // Assert
    expect(readFileSync(journal, "utf8")).toBe("b\n");
    expect(readdirSync(dirname(journal))).toStrictEqual(["journal.jsonl"]);
  });

  it("writes a file whole beside it and renames it over, so a read-only folder refuses it, the old text kept", async () => {
    // Arrange
    const at = placed();
    const page = at("slices/slice-001/slice.md");
    await nodeFileOps.writeWhole(page, text("old\n"));
    chmodSync(dirname(page), 0o555);

    // Act, Assert
    try {
      await expect(nodeFileOps.writeWhole(page, text("new\n"))).rejects.toThrow(/EACCES/u);
    } finally {
      chmodSync(dirname(page), 0o755);
    }

    // Assert
    expect(readFileSync(page, "utf8")).toBe("old\n");
  });
});

describe("Node's file operations, cutting and removing (Design 11)", () => {
  it("cuts a file back to its first bytes, counted as bytes", async () => {
    // Arrange
    const at = placed();
    const log = at("a.jsonl");
    writeFileSync(log, "é1\npartial");

    // Act
    await nodeFileOps.cutTo(log, 4);

    // Assert
    expect(readFileSync(log, "utf8")).toBe("é1\n");
  });

  it("removes a file, and a file that isn't there is nothing", async () => {
    // Arrange
    const at = placed();
    const journal = at("journal.jsonl");
    writeFileSync(journal, "x");

    // Act
    await nodeFileOps.remove(journal);
    await nodeFileOps.remove(journal);

    // Assert
    await expect(nodeFileOps.read(journal)).resolves.toBeNull();
  });
});

describe("Node's file operations, reading and syncing (Design 11)", () => {
  it("lists every file under a folder, however deep, and none under a folder not there", async () => {
    // Arrange
    const at = placed();
    mkdirSync(at("runs"));
    writeFileSync(at("runs", "2026-12-14.log.jsonl"), "");
    mkdirSync(at("slices", "slice-1"), { recursive: true });
    writeFileSync(at("slices", "slice-1", "slice.log.jsonl"), "");

    // Act, Assert
    const rows = await nodeFileOps.list(at());
    expect([...rows].toSorted()).toStrictEqual([
      at("runs", "2026-12-14.log.jsonl"),
      at("slices", "slice-1", "slice.log.jsonl"),
    ]);
    await expect(nodeFileOps.list(at("nowhere"))).resolves.toStrictEqual([]);
  });

  it("syncs a file and its folder, and a removed file's folder alone", async () => {
    // Arrange
    const at = placed();
    const journal = at("journal.jsonl");
    writeFileSync(journal, "x");

    // Act, Assert
    await expect(nodeFileOps.sync(journal)).resolves.toBeUndefined();

    // Arrange
    await nodeFileOps.remove(journal);

    // Act, Assert
    await expect(nodeFileOps.sync(journal)).resolves.toBeUndefined();
  });
});

describe("Node's file operations, what they can't do (Design 11)", () => {
  it("says what it can't do, other than a file not there", async () => {
    // Arrange
    const at = placed();
    const locked = at("locked");
    mkdirSync(locked);
    writeFileSync(join(locked, "a.jsonl"), "x");
    chmodSync(locked, 0o000);

    // Act, Assert
    try {
      await expect(nodeFileOps.read(jsonPathSchema.parse(join(locked, "a.jsonl")))).rejects.toThrow(
        "EACCES",
      );
      await expect(nodeFileOps.list(locked)).rejects.toThrow("EACCES");
      await expect(nodeFileOps.sync(jsonPathSchema.parse(join(locked, "a.jsonl")))).rejects.toThrow(
        "EACCES",
      );
    } finally {
      chmodSync(locked, 0o755);
    }
  });
});
