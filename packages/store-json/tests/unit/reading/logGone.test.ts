import { describe, expect, it } from "vitest";
import { JSON_ROOT, memoryFileOps } from "#shared-test/index.ts";
import { FACTS } from "dalbo-facts";
import { jsonFilesAt } from "#src/jsonFiles.ts";
import { jsonPathSchema } from "#src/fileOps.ts";
import { readingAll } from "#src/reading/logsRead.ts";

/** Design 3: a log there as the store lists its logs, and gone as it reads it. */

const LOG = jsonPathSchema.parse(`${JSON_ROOT}/store/slices/slice-001/slice.log.jsonl`);

describe("a log listed and gone by its read (Design 3)", () => {
  it("reads as empty, as an undo may remove a log it made while another reads", async () => {
    // Arrange
    const memory = memoryFileOps(new Map(), new Set());
    const files = jsonFilesAt(JSON_ROOT);
    const ops = { ...memory.ops, list: () => Promise.resolve([LOG]) };

    // Act
    const read = await readingAll(ops, files, FACTS, null)();

    // Assert
    expect(read.rows).toStrictEqual([]);
  });
});
