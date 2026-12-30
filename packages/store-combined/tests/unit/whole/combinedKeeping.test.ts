import { type Agent, FACT_TYPES, factTypeNameSchema, JSONL_FS } from "dalbo-facts";
import { StoreParityError } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import {
  combined,
  FIRST,
  fullDisk,
  type Had,
  SECOND,
  STATE_SET,
  sameBy,
} from "#tests/helpers/keptApart.ts";
import { OTHER } from "#tests/helpers/notes.ts";
import { ME, TRIO } from "#tests/helpers/together.ts";

/** The stores of a folder looked after as one (slice-062h, Design 1). */

const EACH_HAS_ONE: Had = { sqlite: [FIRST], evolu: [SECOND], [JSONL_FS]: [FIRST] };
const SLICE_ADDED = factTypeNameSchema.parse("sliceAdded");
const REWRITING = { runner: ME, gone: [], rows: [] };

/** One that opened these authors' as it was brought up. */
const whose = (authors: readonly Agent[]) => ({ broughtUp: () => Promise.resolve(authors) });

describe("stores kept as one", () => {
  it("are there only where each of them is", () => {
    // Act
    const whole = combined(EACH_HAS_ONE, {}).keeping.isThere();
    const lacking = combined(EACH_HAS_ONE, { evolu: { isThere: () => false } }).keeping.isThere();

    // Assert
    expect([whole, lacking]).toStrictEqual([true, false]);
  });

  it("are made in turn, none after one that can't be", async () => {
    // Arrange
    const { keeping, steps } = combined(EACH_HAS_ONE, { evolu: { madeFor: fullDisk } });

    // Act, Assert
    await expect(keeping.madeFor(ME)).rejects.toThrow("disk full");
    expect(steps()).toStrictEqual(["sqlite madeFor"]);
  });

  it("are brought up in turn, each author said once", async () => {
    // Arrange
    const { keeping } = combined(EACH_HAS_ONE, {
      evolu: whose([ME, OTHER]),
      [JSONL_FS]: whose([ME]),
    });

    // Act
    const authors = await keeping.broughtUp();

    // Assert
    expect(authors).toStrictEqual([ME, OTHER]);
  });
});

describe("stores rewritten as one", () => {
  it("begin where a row can be refused for its author", async () => {
    // Arrange
    const { keeping, steps } = combined(EACH_HAS_ONE, {});

    // Act
    await keeping.rewritten(REWRITING);

    // Assert
    expect(steps()).toStrictEqual(["evolu rewritten", "sqlite rewritten", "jsonl-fs rewritten"]);
  });

  it("that refuse a row for its author have changed none of the others", async () => {
    // Arrange
    const { keeping, steps } = combined(EACH_HAS_ONE, { evolu: { rewritten: fullDisk } });

    // Act, Assert
    await expect(keeping.rewritten(REWRITING)).rejects.toThrow("disk full");
    expect(steps()).toStrictEqual([]);
  });
});

describe("every row of stores kept as one", () => {
  it("is given once as it was written, however many have it", async () => {
    // Act
    const rows = await combined(EACH_HAS_ONE, {}).keeping.rowsAsWritten(new Map());

    // Assert
    expect(rows).toStrictEqual([FIRST, SECOND]);
  });

  it("is compared with those of its own kind", async () => {
    // Arrange
    const had: Had = { sqlite: [FIRST, STATE_SET], [JSONL_FS]: [STATE_SET] };

    // Act
    const rows = await combined(had, {}).keeping.rowsAsWritten(new Map());

    // Assert
    expect(rows).toStrictEqual([FIRST, STATE_SET]);
  });

  it("is given once by its kind, and each store's closed after", async () => {
    // Arrange
    const { keeping, steps } = combined(EACH_HAS_ONE, {});

    // Act
    const every = await keeping.everyRow();
    const rows = await every.list("sliceAdded");
    await every[Symbol.asyncDispose]();

    // Assert
    expect(rows.map(({ id }) => id)).toStrictEqual([FIRST.id, SECOND.id]);
    expect(steps()).toStrictEqual(["jsonl-fs closed", "evolu closed", "sqlite closed"]);
  });

  it("isn't given where one store can't be opened, and those opened before it are closed", async () => {
    // Arrange
    const { keeping, steps } = combined(EACH_HAS_ONE, { [JSONL_FS]: { everyRow: fullDisk } });

    // Act, Assert
    await expect(keeping.everyRow()).rejects.toThrow("disk full");
    expect(steps()).toStrictEqual(["evolu closed", "sqlite closed"]);
  });
});

describe("a row that two stores have under two authors", () => {
  const TWO: Had = { sqlite: [FIRST], evolu: [], [JSONL_FS]: [sameBy(FIRST, OTHER)] };
  /** Only that one: Evolu's lacking it is no reason to refuse. */
  const REFUSED = {
    compared: TRIO.map((store) => ({ shown: store })),
    gaps: [
      {
        type: SLICE_ADDED,
        id: FIRST.id,
        missingFrom: "neither",
        heldAs: [
          { store: "sqlite", author: ME },
          { store: JSONL_FS, author: OTHER },
        ],
      },
    ],
  };

  it("is refused as it was written, saying whose each says it is", async () => {
    // Act
    const reading = combined(TWO, {}).keeping.rowsAsWritten(new Map());

    // Assert
    await expect(reading).rejects.toMatchObject(REFUSED);
    await expect(reading).rejects.toBeInstanceOf(StoreParityError);
  });

  it("is refused as it's listed", async () => {
    // Arrange
    await using every = await combined(TWO, {}).keeping.everyRow();

    // Act, Assert
    await expect(every.list("sliceAdded")).rejects.toMatchObject(REFUSED);
  });

  it("isn't, where a store has it under both", async () => {
    // Arrange
    const both: Had = { sqlite: [FIRST], evolu: [FIRST, sameBy(FIRST, OTHER)] };

    // Act
    await using every = await combined(both, {}).keeping.everyRow();
    const lists = await Promise.all(FACT_TYPES.map((kind) => every.list(kind)));

    // Assert
    expect(lists.flat().map(({ author }) => author)).toStrictEqual([ME]);
  });
});
