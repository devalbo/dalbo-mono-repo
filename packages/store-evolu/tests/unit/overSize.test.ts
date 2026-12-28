import { VK7, as } from "#tests/helpers/oneSlice.ts";
import { describe, expect, it } from "vitest";
import { freshFolder, running } from "#tests/helpers/evoluFolder.ts";
import { evoluTableOf } from "#src/evoluTables.ts";
import { freeText } from "dalbo-brands";
import { madeWhole } from "#src/node/madeWhole.ts";
import { openEvoluStore } from "#src/evoluStore.ts";
import { z } from "zod";

/** A fact too big for Evolu to write in one go. */

describe("a fact over Evolu's maxMutationSize (slice-003a1, chosen 5)", () => {
  it("is refused before the batch's first is written, naming it and both sizes", async () => {
    // Arrange
    // Each of dalbo's texts has a most, so none of its kinds reaches Evolu's 640,000 bytes: this one has none.
    const facts = { noted: z.strictObject({ text: freeText("a note") }) };
    const folder = freshFolder();
    const schema = { facts, tables: { noted: evoluTableOf(facts.noted) } };
    await madeWhole(schema.tables, { folder, author: VK7 }, running);
    const store = await openEvoluStore(schema, { ...as, folder });

    // Act
    const written = store.write([
      { type: "noted", text: freeText("a note").parse("short") },
      { type: "noted", text: freeText("a note").parse("x".repeat(1_000_000)) },
    ]);

    // Assert
    await expect(written).rejects.toThrow(
      /^noted [\w-]{8} is \d+ bytes, over Evolu's maxMutationSize \(640000\)$/u,
    );
    expect(await store.list("noted")).toEqual([]);
    await store[Symbol.asyncDispose]();
  });
});
