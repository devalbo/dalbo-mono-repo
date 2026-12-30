import { agentSchema } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { jsonPathSchema, lineOf } from "dalbo-store-json";
import { describe, expect, it } from "vitest";
import {
  JSON_ROOT,
  keepingOver,
  logged,
  type MemoryFileOps,
  memoryFileOps,
} from "#shared-test/index.ts";
import { everyPageOver, madeUp } from "#tests/helpers/madeUp.ts";

/**
 * A line that's in the logs twice, as a merge of two branches' logs or a hand could leave it (slice-062c): its row is
 * given once, whichever way it's asked for, and nothing is changed by reading it (cl-albo1/2295).
 */

const ME = agentSchema.parse("cl-vk7");
const ADDED = sliceAddedFact({});
const MINE = { ...ADDED, id: idOf(ADDED, ME), author: ME };
const ANOTHERS_LOG = jsonPathSchema.parse(`${JSON_ROOT}/store/slices/slice-002/slice.log.jsonl`);

type Rows = Parameters<typeof logged>[1];

/** Files whose logs hold `rows`, a line each. */
const filesWith = (rows: Rows): MemoryFileOps => {
  const memory = memoryFileOps(new Map(), new Set());
  logged(memory.files, rows);
  return memory;
};
/** Its line twice in one log, and once more in another's. */
const repeated = (): MemoryFileOps => {
  const memory = filesWith([MINE, MINE]);
  memory.files.set(ANOTHERS_LOG, lineOf(MINE));
  return memory;
};
const pagesOf = ({ files }: MemoryFileOps) => [...files].filter(([path]) => path.endsWith(".md"));
const keptIn = (memory: MemoryFileOps) => keepingOver(memory, madeUp(), {});

describe("a row whose line is in the logs more than once", () => {
  it("is given once by an open store, listed, asked for by its id, and read with others", async () => {
    // Arrange
    await using store = await keptIn(repeated()).opened(ME);

    // Act
    const listed = await store.list("sliceAdded");
    const asked = await store.everyRowOf("sliceAdded", new Set([MINE.id]));
    const together = await store.readTogether(["sliceAdded"]);

    // Assert
    const ids = [listed, asked, together.list("sliceAdded")].map((rows) =>
      rows.map(({ id }) => id),
    );
    expect(ids).toStrictEqual([[MINE.id], [MINE.id], [MINE.id]]);
  });

  it("is given once where every row is read, whoever's", async () => {
    // Arrange
    await using every = await keptIn(repeated()).everyRow();

    // Act
    const rows = await every.list("sliceAdded");

    // Assert
    expect(rows.map(({ id }) => id)).toStrictEqual([MINE.id]);
  });
});

describe("a line that's in the logs more than once", () => {
  it("is given once as it was written, by the first of its lines, and no file is changed", async () => {
    // Arrange
    const memory = repeated();
    const files = new Map(memory.files);

    // Act
    const rows = await keptIn(memory).rowsAsWritten(new Map());

    // Assert
    expect(rows.map(({ id }) => id)).toStrictEqual([MINE.id]);
    expect(memory.files).toStrictEqual(files);
  });

  it("is on its page once", async () => {
    // Arrange
    const [once, twice] = [filesWith([MINE]), filesWith([MINE, MINE])];

    // Act
    await everyPageOver(once.ops, false);
    await everyPageOver(twice.ops, false);

    // Assert
    expect(pagesOf(once)).toHaveLength(1);
    expect(pagesOf(twice)).toStrictEqual(pagesOf(once));
  });
});

describe("two lines with one id that say different things", () => {
  it("are both given, for whoever reads them to see", async () => {
    // Arrange
    const memory = filesWith([MINE, { ...MINE, sliceName: "changed by hand" }, MINE]);
    await using store = await keptIn(memory).opened(ME);

    // Act
    const listed = await store.list("sliceAdded");
    const asWritten = await keptIn(memory).rowsAsWritten(new Map());

    // Assert
    expect(listed.map(({ sliceName }) => sliceName)).toStrictEqual([
      MINE.sliceName,
      "changed by hand",
    ]);
    expect(asWritten).toHaveLength(2);
  });
});
