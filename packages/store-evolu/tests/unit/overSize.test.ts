import { VK7, as } from "#tests/helpers/oneSlice.ts";
import { describe, expect, it } from "vitest";
import { freshFolder, running } from "#tests/helpers/evoluFolder.ts";
import { evoluTableOf, madeWhole, openEvoluStore } from "dalbo-store-evolu";
import { freeText } from "dalbo-brands";
import { factIdSchema } from "dalbo-facts";
import { z } from "zod";

/** A fact too big for Evolu to write in one go. */

/** Past the 32,766 words that a statement of SQLite's takes. */
const PAST_A_STATEMENT = 33_000;
// Each of dalbo's texts has a most, so none of its kinds reaches Evolu's 640,000 bytes: this one has none.
const TEXT = freeText("a note");
const FACTS = { noted: z.strictObject({ text: TEXT }) };
const SCHEMA = { facts: FACTS, tables: { noted: evoluTableOf(FACTS.noted) } };
const NOTED = z.strictObject({ type: z.literal("noted"), text: TEXT });
const noted = (text: z.input<typeof TEXT>) => NOTED.parse({ type: "noted", text });
const TOO_BIG = noted("x".repeat(1_000_000));
const SAID = /^noted [\w-]{8} is \d+ bytes, over Evolu's maxMutationSize \(640000\)$/u;

const ROW = { id: factIdSchema.parse("A".repeat(22)), author: VK7 };

describe("what Evolu would never take, asked before a write is noted (slice-062g, Design 5)", () => {
  it("is the row over its size, said as the write says it, with its author or none; and nothing where each fits", async () => {
    // Arrange
    const folder = freshFolder();
    await madeWhole(SCHEMA.tables, { folder, author: VK7 }, running);
    await using store = await openEvoluStore(SCHEMA, { ...as, folder });
    const small = { ...ROW, fact: noted("short") };

    // Act
    const large = store.neverTakes([small, { ...ROW, fact: TOO_BIG }]);
    const nobodys = store.neverTakes([{ ...ROW, author: null, fact: TOO_BIG }]);

    // Assert
    expect(large?.message).toMatch(SAID);
    expect(nobodys?.message).toMatch(SAID);
    expect(nobodys?.message).not.toBe(large?.message);
    expect(store.neverTakes([small])).toBeNull();
    const kept = await store.list("noted");
    expect(kept).toStrictEqual([]);
  });
});

describe("a fact over Evolu's maxMutationSize (slice-003a1, chosen 5)", () => {
  it.each([
    { among: "one more", facts: [noted("short"), TOO_BIG] },
    {
      among: "more than one statement names, each looked for first",
      facts: [
        TOO_BIG,
        ...Array.from({ length: PAST_A_STATEMENT }, (_, at) => noted(`short ${String(at)}`)),
      ],
    },
  ])(
    "is refused before any is written, naming it and both sizes, among $among",
    async ({ facts }) => {
      // Arrange
      const folder = freshFolder();
      await madeWhole(SCHEMA.tables, { folder, author: VK7 }, running);
      await using store = await openEvoluStore(SCHEMA, { ...as, folder });

      // Act
      const written = store.write(facts);

      // Assert
      await expect(written).rejects.toThrow(SAID);
      const kept = await store.list("noted");
      expect(kept).toStrictEqual([]);
    },
  );
});
