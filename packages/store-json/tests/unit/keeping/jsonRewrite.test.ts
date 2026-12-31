import { isDeepStrictEqual } from "node:util";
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
  const gone = rows.filter(({ fields }) => fields.sliceName === "old");
  return { gone: gone.map(({ type, id }) => goneRowSchema.parse({ type, id })), rows: NEW };
};

const REWRITTEN = holding(KEPT, OTHER, ...NEW);

const LEFT = /\/store\/pages-to-write\/[^/]+$/u;
/** The store's files, but what's left to be put on pages. */
const logsIn = (files: MemoryFileOps["files"]) =>
  new Map([...files].filter(([path]) => !LEFT.test(path)));
/** What's left to be put on pages, each once. */
const leftIn = (files: MemoryFileOps["files"]) => [
  ...new Set([...files].filter(([path]) => LEFT.test(path)).map(([, text]) => text)),
];
const EVERY_PAGE = [fileTextSchema.parse('{"rows":"every"}\n')];

describe("a store's old rows rewritten", () => {
  it(
    "takes the old row out and puts the new ones in, each in its log, the rest as they were",
    { tags: ["test-id:U-JSON-REWRITE-01", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const memory = memoryFileOps(holding(OLD, KEPT, OTHER), new Set());

      // Act, Assert
      const gone = [{ type: "sliceAdded", id: OLD.id }];
      await expect(migratedBy(memory, becoming)).resolves.toStrictEqual(gone);
      expect(logsIn(memory.files)).toStrictEqual(REWRITTEN);
    },
  );

  it("writes nothing when no row is old", { tags: ["test-id:U-JSON-REWRITE-02"] }, async () => {
    // Arrange
    const memory = memoryFileOps(holding(KEPT), new Set());

    // Act, Assert
    await expect(migratedBy(memory, becoming)).resolves.toStrictEqual([]);
    expect(memory.done.filter((op) => !/^(?:read|list) /u.test(op))).toStrictEqual([]);
  });
});

describe("a store's old rows rewritten, some of it done already", () => {
  it(
    "puts no row in twice: one there already is left",
    { tags: ["test-id:U-JSON-REWRITE-03", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const memory = memoryFileOps(holding(OLD, KEPT, OTHER, ...NEW), new Set());

      // Act
      await migratedBy(memory, becoming);

      // Assert
      expect(logsIn(memory.files)).toStrictEqual(REWRITTEN);
    },
  );

  it(
    "is finished by the next, wherever it was stopped",
    { tags: ["test-id:U-JSON-REWRITE-04", "guarantee:store/rewritten-whole", "also-in:STORE-20"] },
    async () => {
      // Arrange
      const whole = memoryFileOps(holding(OLD, KEPT, OTHER), new Set());
      await migratedBy(whole, becoming);

      // Act, Assert
      for (const count of whole.done.keys()) {
        const stopped = memoryFileOps(holding(OLD, KEPT, OTHER), new Set());
        stopped.stopAfter(count);
        await expect(migratedBy(stopped, becoming)).rejects.toThrow("stopped after");
        const next = memoryFileOps(stopped.files, new Set());
        await migratedBy(next, becoming);
        expect(logsIn(next.files)).toStrictEqual(REWRITTEN);
      }
    },
  );
});

describe("an old row whose line is in its log twice", () => {
  it(
    "is taken out by both its lines",
    { tags: ["test-id:U-JSON-REWRITE-05", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const memory = memoryFileOps(holding(OLD, OLD, KEPT, OTHER), new Set());

      // Act
      await migratedBy(memory, becoming);

      // Assert
      expect(logsIn(memory.files)).toStrictEqual(REWRITTEN);
    },
  );
});

/** What was done to the journal and the logs, in order. */
const changesOf = ({ done }: Pick<MemoryFileOps, "done">) =>
  done.filter((op) => !/^(?:read|list) /u.test(op) && !LEFT.test(op));

describe("a rewrite's steps, each on the disk before the next", () => {
  it(
    "are its journal, each log it changes, and its journal taken away",
    { tags: ["test-id:U-JSON-REWRITE-06", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const memory = memoryFileOps(holding(OLD, KEPT, OTHER), new Set());

      // Act
      await migratedBy(memory, becoming);

      // Assert
      const logs = NEW.flatMap((row) => [`writeWhole ${logFor(row)}`, `sync ${logFor(row)}`]);
      expect(changesOf(memory)).toStrictEqual([
        `writeWhole ${FILES.journal}`,
        `sync ${FILES.journal}`,
        ...logs,
        `remove ${FILES.journal}`,
        `sync ${FILES.journal}`,
      ]);
    },
  );
});

describe("every page, where a rewrite may have changed what's on it", () => {
  it(
    "is left to be written before any row is, wherever the rewrite was stopped",
    { tags: ["test-id:U-JSON-REWRITE-07", "guarantee:store/pages-follow"] },
    async () => {
      // Arrange
      const whole = memoryFileOps(holding(OLD, KEPT, OTHER), new Set());
      await migratedBy(whole, becoming);
      const before = [...holding(OLD, KEPT, OTHER)];

      // Act
      const stops = [...whole.done.keys()].map(async (count) => {
        const stopped = memoryFileOps(holding(OLD, KEPT, OTHER), new Set());
        stopped.stopAfter(count);
        await expect(migratedBy(stopped, becoming)).rejects.toThrow("stopped after");
        return stopped.files;
      });
      const files = await Promise.all(stops);

      // Assert
      const changed = files.filter((each) => !isDeepStrictEqual([...logsIn(each)], before));
      expect(changed.length).toBeGreaterThan(0);
      expect(changed.map((each) => leftIn(each))).toStrictEqual(changed.map(() => EVERY_PAGE));
      expect(leftIn(whole.files)).toStrictEqual(EVERY_PAGE);
    },
  );
});

describe("a store with a line that can't be rewritten", () => {
  it.each([
    ["a line that isn't JSON", "{torn\n", "JSON"],
    ["a row with no id", `${JSON.stringify({ type: "sliceAdded" })}\n`, "not a stored fact"],
  ])(
    "is refused for %s, its line named and nothing written",
    { tags: ["test-id:U-JSON-REWRITE-08", "guarantee:store/trouble-names-the-store"] },
    async (_what, line, why) => {
      // Arrange
      const files = holding(OLD);
      files.set(logFor(OLD), fileTextSchema.parse(`${line}${lineFor(OLD)}`));
      const memory = memoryFileOps(new Map(files), new Set());

      // Act
      const refused = migratedBy(memory, becoming);

      // Assert
      await expect(refused).rejects.toBeInstanceOf(LineUnreadableError);
      await expect(refused).rejects.toThrow(why);
      expect(memory.files).toStrictEqual(files);
    },
  );
});
