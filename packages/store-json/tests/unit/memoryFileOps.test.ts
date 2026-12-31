import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { fileTextSchema } from "dalbo-facts";
import { jsonPathSchema } from "#src/fileOps.ts";
import { memoryFileOps, StoppedError } from "#shared-test/memoryFileOps.ts";

const log = jsonPathSchema.parse("/root/store/slices/slice-1/slice.log.jsonl");
const journal = jsonPathSchema.parse("/root/store/journal.jsonl");
const text = (words: z.input<typeof fileTextSchema>) => fileTextSchema.parse(words);

/** A write's operations: the journal, a line, the journal gone. */
const write = async (ops: ReturnType<typeof memoryFileOps>["ops"]): Promise<void> => {
  await ops.writeWhole(journal, text("j\n"));
  await ops.sync(journal);
  await ops.append(log, text("é1\n"));
  await ops.sync(log);
  await ops.remove(journal);
  await ops.sync(journal);
};

/** Each place a write can stop, and the journal there is then. */
const STOPS = [
  { count: 0, left: null },
  { count: 1, left: "j\n" },
  { count: 2, left: "j\n" },
  { count: 3, left: "j\n" },
  { count: 4, left: "j\n" },
  { count: 5, left: null },
];

describe("file operations in memory (Design 11)", () => {
  it("records each operation, in order", async () => {
    // Arrange
    const memory = memoryFileOps(new Map(), new Set());

    // Act
    await write(memory.ops);

    // Assert
    expect(memory.done.map((op) => op.split(" ")[0])).toStrictEqual([
      "writeWhole",
      "sync",
      "append",
      "sync",
      "remove",
      "sync",
    ]);
    expect([...memory.files]).toStrictEqual([[log, "é1\n"]]);
  });

  it("stops after each operation, the files as they were then, and reopens on them", async () => {
    // Act, Assert
    for (const { count, left } of STOPS) {
      const memory = memoryFileOps(new Map(), new Set());
      memory.stopAfter(count);
      await expect(write(memory.ops)).rejects.toThrow(StoppedError);
      expect(memory.done).toHaveLength(count);
      const reopened = memoryFileOps(memory.files, new Set());
      await expect(reopened.ops.read(journal)).resolves.toBe(left);
    }
  });
});

describe("file operations in memory, one by one (Design 11)", () => {
  it("reads, cuts by bytes, and lists under a folder", async () => {
    // Arrange
    const memory = memoryFileOps(new Map(), new Set());

    // Act, Assert
    await expect(memory.ops.read(log)).resolves.toBeNull();

    // Act
    await memory.ops.append(log, text("é1\npartial"));
    await memory.ops.cutTo(log, 4);

    // Act, Assert
    await expect(memory.ops.read(log)).resolves.toBe("é1\n");
    await expect(memory.ops.list(jsonPathSchema.parse("/root/store"))).resolves.toStrictEqual([
      log,
    ]);
    await expect(
      memory.ops.list(jsonPathSchema.parse("/root/store/slices/slice-1/slice")),
    ).resolves.toStrictEqual([]);
  });
});
