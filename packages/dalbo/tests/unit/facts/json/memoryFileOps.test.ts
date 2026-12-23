import { describe, expect, it } from "vitest";
import { fileTextSchema } from "../../../../src/facts/basics/paths.ts";
import { jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import { memoryFileOps, Stopped } from "../../../helpers/json/memoryFileOps.ts";

const log = jsonPathSchema.parse("/root/store/slices/slice-1/slice.log.jsonl");
const journal = jsonPathSchema.parse("/root/store/journal.jsonl");
const text = (words: string) => fileTextSchema.parse(words);

/** A write's operations: the journal, a line, the journal gone. */
const write = async (ops: ReturnType<typeof memoryFileOps>["ops"]): Promise<void> => {
  await ops.writeWhole(journal, text("j\n"));
  await ops.sync(journal);
  await ops.append(log, text("é1\n"));
  await ops.sync(log);
  await ops.remove(journal);
  await ops.sync(journal);
};

describe("file operations in memory (Design 11)", () => {
  it("records each operation, in order", async () => {
    const memory = memoryFileOps();
    await write(memory.ops);
    expect(memory.done.map((op) => op.split(" ")[0])).toEqual([
      "writeWhole",
      "sync",
      "append",
      "sync",
      "remove",
      "sync",
    ]);
    expect([...memory.files]).toEqual([[log, "é1\n"]]);
  });

  it("stops after each operation, the files as they were then, and reopens on them", async () => {
    for (const count of [0, 1, 2, 3, 4, 5]) {
      const memory = memoryFileOps();
      memory.stopAfter(count);
      await expect(write(memory.ops)).rejects.toThrow(Stopped);
      expect(memory.done).toHaveLength(count);
      const reopened = memoryFileOps(memory.files);
      expect(await reopened.ops.read(journal)).toBe(count >= 1 && count < 5 ? "j\n" : null);
    }
  });

  it("reads, cuts by bytes, and lists under a folder", async () => {
    const memory = memoryFileOps();
    expect(await memory.ops.read(log)).toBeNull();
    await memory.ops.append(log, text("é1\npartial"));
    await memory.ops.cutTo(log, 4);
    expect(await memory.ops.read(log)).toBe("é1\n");
    expect(await memory.ops.list(jsonPathSchema.parse("/root/store"))).toEqual([log]);
    expect(await memory.ops.list(jsonPathSchema.parse("/root/store/slices/slice-1/slice"))).toEqual(
      [],
    );
  });
});
