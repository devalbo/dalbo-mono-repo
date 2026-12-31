import { agentSchema, blobSchema, factIdSchema } from "dalbo-facts";
import { migrationNameSchema } from "dalbo-store-interface";
import { rawRowOf } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { rewriteOld } from "#src/facts/migrating/rewrite.ts";

/** The order a rewrite writes old rows in, where their ids would give another (slice-057n). */

const VK7 = agentSchema.parse("cl-vk7");
const BY = {
  runner: VK7,
  migration: migrationNameSchema.parse("20261220162356_facts"),
  labelsBlob: blobSchema.parse("edd4f3a3233fe20730f729e954b3c0f47a926edc"),
};
const EARLIER = "2026-12-13T10:01:00.000Z";
const LATER = "2026-12-13T10:02:00.000Z";

const written = (letter: "A" | "B", atTime: typeof EARLIER | typeof LATER) => ({
  type: "slikWritten",
  id: factIdSchema.parse(letter.repeat(22)),
  author: VK7,
  fields: rawRowOf("slikWritten", { replacesSlikId: null, atTime }),
});

describe("old rows rewritten", () => {
  it("are written by their times, and not by their ids", async () => {
    // Arrange
    const rows = [written("A", LATER), written("B", EARLIER)];

    // Act
    const { gone } = await rewriteOld(rows, BY);

    // Assert
    expect(gone).toStrictEqual(rows.map(({ id }) => id).toReversed());
  });
});
