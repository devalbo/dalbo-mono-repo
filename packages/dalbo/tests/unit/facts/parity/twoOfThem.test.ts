import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { COMBINING } from "#shared-test/saidAs.ts";
import { togetherBy } from "./together.ts";

/** Two stores put together, whichever two: a write through them, and what a refusal leaves (slices 003a1 and 003a3). */

const FACT = sliceAddedFact();
const fails = () => Promise.reject(new Error("disk full"));

describe("parity over SQLite and Evolu", () => {
  it("undoes SQLite's write where Evolu refuses, in the refusal's own words (V10)", async () => {
    // Arrange
    const { parity, holding } = togetherBy({ atEvolu: fails }, ["sqlite", "evolu"], COMBINING);

    // Act
    const refused = parity.write([FACT]);

    // Assert
    await expect(refused).rejects.toThrow("evolu didn't take them (disk full)");
    expect(holding()).toStrictEqual([]);
  });

  it("gives what an exclusive body gave", async () => {
    // Arrange
    const { parity } = togetherBy({}, ["sqlite", "evolu"], COMBINING);

    // Act
    const ran = await parity.exclusive(() => Promise.resolve(7));

    // Assert
    expect(ran).toBe(7);
  });
});

describe("parity over two of them (Design 5)", () => {
  it.each<{ readonly over: readonly HeldStore[] }>([
    { over: ["sqlite", "evolu"] },
    { over: ["sqlite", JSONL_FS] },
    { over: ["evolu", JSONL_FS] },
  ])("over $over writes to both and no other, the same again skipped", async ({ over }) => {
    // Arrange
    const { parity, holding } = togetherBy({}, over, COMBINING);

    // Act
    const once = await parity.write([FACT]);
    const again = await parity.exclusive(() => parity.write([FACT]));
    const listed = await parity.list("sliceAdded");
    await parity[Symbol.asyncDispose]();

    // Assert
    expect(once).toMatchObject({ written: 1, skipped: 0 });
    expect(again).toMatchObject({ written: 0, skipped: 1 });
    expect(holding()).toStrictEqual(over);
    expect(listed).toHaveLength(1);
  });

  it("over SQLite and the JSON store, a COMMIT that fails is held by the JSON store alone", async () => {
    // Arrange
    const { parity } = togetherBy({ failingCommit: () => true }, ["sqlite", JSONL_FS], COMBINING);

    // Act
    const refused = parity.write([FACT]);

    // Assert
    await expect(refused).rejects.toMatchObject({ heldBy: [JSONL_FS] });
  });
});
