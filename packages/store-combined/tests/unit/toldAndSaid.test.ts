import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { combining, togetherBy, trio } from "#tests/helpers/together.ts";

/** What the stores together are told of each, as they say it (slice-062f). */

const FACT = sliceAddedFact();
const AUTHORS_ALONE = { gaps: [{ missingFrom: "evolu", copiedBy: "its-author" }] };

describe("a fact that the last store alone lacks", () => {
  it("is said to be its author's to copy, by a list and by kinds read together", async () => {
    // Arrange
    const { alone, parity } = togetherBy({}, ["sqlite", "evolu"], combining());
    await alone.sqlite.write([FACT]);

    // Act
    const [listed, read] = await Promise.allSettled([
      parity.list("sliceAdded"),
      parity.readTogether(["sliceAdded"]),
    ]);

    // Assert
    expect(listed).toMatchObject({ status: "rejected", reason: AUTHORS_ALONE });
    expect(read).toMatchObject({ status: "rejected", reason: AUTHORS_ALONE });
  });

  it("is anybody's to copy where it's another that lacks it", async () => {
    // Arrange
    const { alone, parity } = trio({});
    await alone.sqlite.write([FACT]);
    await alone.evolu.write([FACT]);

    // Act
    const listed = parity.list("sliceAdded");

    // Assert
    await expect(listed).rejects.toMatchObject({
      gaps: [{ missingFrom: JSONL_FS, copiedBy: "anybody" }],
    });
  });
});

describe("the stores together", () => {
  it("are said in the order that's given, and not the one they're written in", () => {
    // Arrange
    const order: readonly HeldStore[] = ["evolu", JSONL_FS, "sqlite"];

    // Act
    const { writesTo } = togetherBy({}, order, { ...combining(), order }).parity;

    // Assert
    expect(writesTo.stores.map(({ shown }) => shown)).toStrictEqual(order);
  });
});
