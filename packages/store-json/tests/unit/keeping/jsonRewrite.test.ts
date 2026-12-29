import { agentSchema, fileTextSchema } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { JSON_ROOT, type MemoryFileOps, memoryFileOps } from "#shared-test/index.ts";
import { goneRowSchema, LineUnreadableError } from "dalbo-store-interface";
import { type Becoming, migratedBy } from "#tests/helpers/migrated.ts";
import { jsonFilesAt, type JsonPath, lineOf, logOf, placedSchema } from "dalbo-store-json";

/**
 * Old rows rewritten through the store's journal, by what's made up here, which changes one row (slice-031b): what
 * dalbo's own makes of an older dalbo's rows is tested in `dalbo`, with this store.
 */

const FILES = jsonFilesAt(JSON_ROOT);
const VK7 = agentSchema.parse("cl-vk7");

const slice = (
  sliceId: "slice-001" | "slice-002" | "slice-003",
  sliceName: "old" | "kept" | "other" | "new",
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

const becoming: Becoming = (rows) => {
  const gone = rows.filter(({ fields }) => fields["sliceName"] === "old");
  return { gone: gone.map(({ type, id }) => goneRowSchema.parse({ type, id })), rows: NEW };
};

const REWRITTEN = holding(KEPT, OTHER, ...NEW);

describe("a store's old rows rewritten", () => {
  it("takes the old row out and puts the new ones in, each in its log, the rest as they were", async () => {
    // Arrange
    const memory = memoryFileOps(holding(OLD, KEPT, OTHER));

    // Act, Assert
    const gone = [{ type: "sliceAdded", id: OLD.id }];
    await expect(migratedBy(memory, becoming)).resolves.toStrictEqual(gone);
    expect(memory.files).toEqual(REWRITTEN);
  });

  it("writes nothing when no row is old", async () => {
    // Arrange
    const memory = memoryFileOps(holding(KEPT));

    // Act, Assert
    await expect(migratedBy(memory, becoming)).resolves.toStrictEqual([]);
    expect(memory.done.filter((op) => !/^(?:read|list) /u.test(op))).toEqual([]);
  });

  it("puts no row in twice: one there already is left", async () => {
    // Arrange
    const memory = memoryFileOps(holding(OLD, KEPT, OTHER, ...NEW));

    // Act
    await migratedBy(memory, becoming);

    // Assert
    expect(memory.files).toEqual(REWRITTEN);
  });

  it("is finished by the next, wherever it was stopped", async () => {
    // Arrange
    const whole = memoryFileOps(holding(OLD, KEPT, OTHER));
    await migratedBy(whole, becoming);

    // Act, Assert
    for (const count of whole.done.keys()) {
      const stopped = memoryFileOps(holding(OLD, KEPT, OTHER));
      stopped.stopAfter(count);
      await expect(migratedBy(stopped, becoming)).rejects.toThrow("stopped after");
      const next = memoryFileOps(stopped.files);
      await migratedBy(next, becoming);
      expect(next.files).toEqual(REWRITTEN);
    }
  });
});

describe("a store with a line that can't be rewritten", () => {
  it.each([
    ["a line that isn't JSON", "{torn\n", "JSON"],
    ["a row with no id", `${JSON.stringify({ type: "sliceAdded" })}\n`, "not a stored fact"],
  ])("is refused for %s, its line named and nothing written", async (_what, line, why) => {
    // Arrange
    const files = holding(OLD);
    files.set(logFor(OLD), fileTextSchema.parse(`${line}${lineFor(OLD)}`));
    const memory = memoryFileOps(new Map(files));

    // Act
    const refused = migratedBy(memory, becoming);

    // Assert
    await expect(refused).rejects.toBeInstanceOf(LineUnreadableError);
    await expect(refused).rejects.toThrow(why);
    expect(memory.files).toEqual(files);
  });
});
