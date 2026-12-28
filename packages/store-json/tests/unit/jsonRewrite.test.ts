import { shownWords } from "dalbo-brands";
import { agentSchema, fileTextSchema, type OldRow } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { JSON_ROOT, type MemoryFileOps, memoryFileOps } from "../../shared-test/index.ts";
import type { JsonPath } from "../../src/fileOps.ts";
import type { OldRowsRewriter } from "../../src/given.ts";
import { jsonFilesAt } from "../../src/jsonFiles.ts";
import { StoreUnreadable } from "../../src/jsonRead.ts";
import { rewriteJson } from "../../src/jsonRewrite.ts";
import { lineOf, logOf, placedSchema } from "../../src/logs.ts";

/**
 * Old rows rewritten through the store's journal, by a rewriter made up here that changes one row (slice-031b): what
 * dalbo's own makes of an older dalbo's rows is tested in `dalbo`, with this store.
 */

const FILES = jsonFilesAt(JSON_ROOT);
const VK7 = agentSchema.parse("cl-vk7");

const slice = (
  sliceId: "slice-001" | "slice-002" | "slice-003",
  sliceName: "old" | "kept" | "other" | "new" | "wrong",
) => {
  const fact = sliceAddedFact({ sliceId, sliceName });
  return { fact, id: idOf(fact, VK7), author: VK7 };
};
const OLD = slice("slice-001", "old");
const KEPT = slice("slice-001", "kept");
const OTHER = slice("slice-002", "other");
/** What the old row becomes: one in its own log, one in another's, and one in a log there wasn't. */
const NEW = [slice("slice-001", "new"), slice("slice-002", "new"), slice("slice-003", "new")];

const lineFor = ({ fact, id, author }: typeof OLD) => lineOf({ ...fact, id, author });
const logFor = ({ fact }: typeof OLD): JsonPath => FILES.at(logOf(placedSchema.parse(fact)));

/** The files of a store holding `rows`. */
const holding = (...rows: readonly (typeof OLD)[]) => {
  const files: MemoryFileOps["files"] = new Map();
  for (const row of rows) {
    const before = files.get(logFor(row)) ?? "";
    files.set(logFor(row), fileTextSchema.parse(`${before}${lineFor(row)}`));
  }
  return files;
};

const isOld = (row: OldRow): boolean => row.fields["sliceName"] === "old";
const BY: OldRowsRewriter = {
  whyNot: (row) => (row.fields["sliceName"] === "wrong" ? shownWords("its name is wrong") : null),
  rewrite: (rows) => {
    const gone = rows.filter((row) => isOld(row)).map(({ id }) => id);
    return Promise.resolve({ gone, written: gone.length === 0 ? [] : NEW, ids: new Map() });
  },
};

const REWRITTEN = holding(KEPT, OTHER, ...NEW);

describe("a store's old rows rewritten", () => {
  it("takes the old row out and puts the new ones in, each in its log, the rest as they were", async () => {
    // Arrange
    const memory = memoryFileOps(holding(OLD, KEPT, OTHER));

    // Act, Assert
    expect((await rewriteJson(memory.ops, FILES, BY)).gone).toEqual([OLD.id]);
    expect(memory.files).toEqual(REWRITTEN);
  });

  it("writes nothing when no row is old", async () => {
    // Arrange
    const memory = memoryFileOps(holding(KEPT));

    // Act, Assert
    expect((await rewriteJson(memory.ops, FILES, BY)).gone).toEqual([]);
    expect(memory.done.filter((op) => !/^(?:read|list) /u.test(op))).toEqual([]);
  });

  it("puts no row in twice: one there already is left", async () => {
    // Arrange
    const memory = memoryFileOps(holding(OLD, KEPT, OTHER, ...NEW));

    // Act
    await rewriteJson(memory.ops, FILES, BY);

    // Assert
    expect(memory.files).toEqual(REWRITTEN);
  });

  it("is finished by the next, wherever it was stopped", async () => {
    // Arrange
    const whole = memoryFileOps(holding(OLD, KEPT, OTHER));
    await rewriteJson(whole.ops, FILES, BY);

    // Act, Assert
    for (const count of whole.done.keys()) {
      const stopped = memoryFileOps(holding(OLD, KEPT, OTHER));
      stopped.stopAfter(count);
      await expect(rewriteJson(stopped.ops, FILES, BY)).rejects.toThrow("stopped after");
      const next = memoryFileOps(stopped.files);
      await rewriteJson(next.ops, FILES, BY);
      expect(next.files).toEqual(REWRITTEN);
    }
  });
});

describe("a store with a line that can't be rewritten", () => {
  it.each([
    ["a line that isn't JSON", "{torn\n", "JSON"],
    ["a row with no id", `${JSON.stringify({ type: "sliceAdded" })}\n`, "not a stored fact"],
    ["a row the rewriter can't read", lineFor(slice("slice-001", "wrong")), "its name is wrong"],
  ])("is refused for %s, its line named and nothing written", async (_what, line, why) => {
    // Arrange
    const files = holding(OLD);
    files.set(logFor(OLD), fileTextSchema.parse(`${line}${lineFor(OLD)}`));
    const memory = memoryFileOps(new Map(files));

    // Act
    const refused = rewriteJson(memory.ops, FILES, BY);

    // Assert
    await expect(refused).rejects.toBeInstanceOf(StoreUnreadable);
    await expect(refused).rejects.toThrow(why);
    expect(memory.files).toEqual(files);
  });
});
