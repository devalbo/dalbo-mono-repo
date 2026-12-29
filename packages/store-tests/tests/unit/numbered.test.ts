import { sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import { pageless } from "#tests/helpers/readThenWrite/inMemory.ts";
import { addNumbered, ALONE, namesIn, numbered } from "#tests/helpers/readThenWrite/numbered.ts";
import { AGENT_A, AGENT_B } from "#tests/helpers/readThenWrite/stage.ts";
import { NONE, ONE } from "#tests/helpers/readThenWrite/told.ts";

/** What the tests of two dalbos meeting tell by (slice-033c): were these wrong, a number taken twice would look like two. */

/** Two dalbos on one storage, in memory. */
const two = async () => {
  const storage = pageless();
  const one = await storage.open(AGENT_A);
  const other = await storage.open(AGENT_B);
  return { one: commanded(one), other: commanded(other) };
};

describe("a slice's number, as two dalbos take it", () => {
  it("is there twice where both took it", async () => {
    // Arrange
    const { one, other } = await two();
    const taken = sliceAddedFact({ sliceName: numbered(NONE) });
    await one.write([taken]);
    await other.write([taken]);

    // Act
    const names = await namesIn(one);

    // Assert
    expect(names).toStrictEqual(["number 1", "number 1"]);
  });

  it("is by what's there under the lock, and not by what was read before it", async () => {
    // Arrange
    const { one, other } = await two();
    const beforeTheLock = async () => {
      await addNumbered(other, ALONE);
    };

    // Act
    const { answer } = await addNumbered(one, { ...ALONE, beforeTheLock });
    const names = await namesIn(one);

    // Assert
    expect(answer).toStrictEqual({ before: NONE, decidedBy: ONE });
    expect(names).toStrictEqual(["number 1", "number 2"]);
  });
});
