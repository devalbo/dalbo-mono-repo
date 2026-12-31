import { type FactId, type HeldStore, JSONL_FS } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { StoreParityError } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { combining, ME, togetherBy, trio } from "#tests/helpers/together.ts";

/** What the combined store says has been added since a command read (slice-033c, Design 11; combinedStore.contract.ts). */

const [ONE, TWO] = [sliceAddedFact({}), sliceAddedFact({ sliceId: "slice-002" })];
const NONE = new Set<FactId>();

describe("what's been added, in the combined store", () => {
  it("is SQLite's and the JSON store's, Evolu not asked where both are there", async () => {
    // Arrange
    const { alone, parity } = trio({});
    await alone.sqlite.write([ONE]);
    await alone[JSONL_FS].write([ONE]);

    // Act
    const added = await parity.addedSince("sliceAdded", NONE);

    // Assert
    expect(added).toMatchObject({ is: "added", rows: [{ sliceId: "slice-001" }] });
  });
});

describe("what's been added since a row was read, in the combined store", () => {
  it("is none of what was read already", async () => {
    // Arrange
    const { parity } = trio({});
    await parity.write([ONE, TWO]);

    // Act
    const added = await parity.addedSince("sliceAdded", new Set([idOf(ONE, ME)]));

    // Assert
    expect(added.is).toBe("added");
    expect(added.rows.map(({ sliceId }) => sliceId)).toStrictEqual(["slice-002"]);
  });

  it.each<HeldStore>(["sqlite", JSONL_FS])("is refused where %s alone has a row", async (name) => {
    // Arrange
    const { alone, parity } = trio({});
    await alone[name].write([ONE]);

    // Act
    const added = parity.addedSince("sliceAdded", NONE);

    // Assert
    await expect(added).rejects.toThrow(StoreParityError);
  });

  it("asks Evolu where it's one of two", async () => {
    // Arrange
    const { alone, parity } = togetherBy({}, ["sqlite", "evolu"], combining());
    await alone.sqlite.write([ONE]);

    // Act
    const added = parity.addedSince("sliceAdded", NONE);

    // Assert
    await expect(added).rejects.toThrow(StoreParityError);
  });
});

/** The three hold a slice, and the ids that were read have another's too, which none has. */
const gone = async () => {
  const { alone, parity } = trio({});
  await parity.write([ONE]);
  return { alone, parity, known: new Set([ONE, TWO].map((fact) => idOf(fact, ME))) };
};

describe("a row that was read and is gone, in the combined store", () => {
  it("from every store gives the kind whole", async () => {
    // Arrange
    const { parity, known } = await gone();

    // Act
    const since = await parity.addedSince("sliceAdded", known);

    // Assert
    expect(since).toMatchObject({ is: "whole", rows: [{ sliceId: "slice-001" }] });
  });

  it("from one alone is a gap, the kind read whole from each", async () => {
    // Arrange
    const { alone, parity, known } = await gone();
    await alone.sqlite.write([TWO]);

    // Act
    const since = parity.addedSince("sliceAdded", known);

    // Assert
    const gaps = [{ id: idOf(TWO, ME), missingFrom: JSONL_FS }];
    await expect(since).rejects.toMatchObject({ name: "StoreParityError", gaps });
  });
});
