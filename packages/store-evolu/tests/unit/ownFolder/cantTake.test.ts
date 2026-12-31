import { readdirSync } from "node:fs";
import { freeText } from "dalbo-brands";
import { type Agent, factIdSchema, storeFolderSchema, TEN_SECONDS } from "dalbo-facts";
import { steppedClock } from "dalbo-facts/shared-test";
import { evoluTableOf, evoluUnsynced } from "dalbo-store-evolu";
import { tempFolder } from "dalbo-vitest-preset";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { AGENT_A, AGENT_B, running } from "#tests/helpers/evoluFolder.ts";

/** Which rows Evolu's store can't take, said before any is given to it (slice-062h, Design 3). */

// Each of dalbo's texts has a most, so none of its kinds reaches Evolu's size: this one has none.
const TEXT = freeText("a note");
const FACTS = { noted: z.strictObject({ text: TEXT }) };
const NOTED = z.strictObject({ type: z.literal("noted"), text: TEXT });
const SMALL = NOTED.parse({ type: "noted", text: "short" });
const LARGE = NOTED.parse({ type: "noted", text: "x".repeat(1_000_000) });

const keptIn = evoluUnsynced(
  { facts: FACTS, tables: { noted: evoluTableOf(FACTS.noted) } },
  { clock: steppedClock(0), running, lockWait: TEN_SECONDS },
);
/** Evolu's store in a new folder, with a database for each of `authors`. */
const withAuthors = async (authors: readonly Agent[]) => {
  const folder = storeFolderSchema.parse(tempFolder("dalbo-cant-take-"));
  const kept = keptIn(folder);
  for (const author of authors) await kept.madeFor(author);
  return { folder, kept };
};
const rowOf = (letter: "A" | "B" | "C", author: Agent, fact: typeof SMALL) => ({
  id: factIdSchema.parse(`${letter.repeat(21)}A`),
  author,
  fact,
});
const saidOf = ({ id, author }: ReturnType<typeof rowOf>) => ({ type: "noted", id, author });

describe("what Evolu's store can't take", () => {
  it("is a row whose author has no database here, but the runner's never", async () => {
    // Arrange
    const { kept } = await withAuthors([AGENT_A]);
    const theirs = rowOf("B", AGENT_B, SMALL);

    // Act
    const byOther = await kept.cantTake(AGENT_A, [rowOf("A", AGENT_A, SMALL), theirs]);
    const byThem = await kept.cantTake(AGENT_B, [theirs]);

    // Assert
    expect(byOther).toStrictEqual([{ row: saidOf(theirs), why: "its-author-isnt-here" }]);
    expect(byThem).toStrictEqual([]);
  });

  it("is one over its size, whoever's it is, as nobody's copying it would help", async () => {
    // Arrange
    const { kept } = await withAuthors([AGENT_A]);
    const mine = rowOf("A", AGENT_A, LARGE);
    const theirs = rowOf("B", AGENT_B, LARGE);

    // Act
    const cant = await kept.cantTake(AGENT_A, [mine, rowOf("C", AGENT_A, SMALL), theirs]);

    // Assert
    expect(cant).toStrictEqual([
      { row: saidOf(mine), why: "too-big" },
      { row: saidOf(theirs), why: "too-big" },
    ]);
  });
});

describe("what a lost Evolu store couldn't take", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is measured all the same, and nothing is left of that, nor made in the store", async () => {
    // Arrange
    const { folder, kept } = await withAuthors([]);
    const temporary = tempFolder("dalbo-measured-in-");
    vi.stubEnv("TMPDIR", temporary);
    const mine = rowOf("A", AGENT_A, LARGE);

    // Act
    const cant = await kept.cantTake(AGENT_A, [mine, rowOf("B", AGENT_B, SMALL)]);

    // Assert
    expect(cant.map(({ why }) => why)).toStrictEqual(["too-big", "its-author-isnt-here"]);
    expect(readdirSync(folder)).toStrictEqual([]);
    expect(readdirSync(temporary)).toStrictEqual([]);
  });

  it("is nothing where there's no row, and no database is made to say so", async () => {
    // Arrange
    const { folder, kept } = await withAuthors([]);

    // Act
    const cant = await kept.cantTake(AGENT_A, []);

    // Assert
    expect(cant).toStrictEqual([]);
    expect(readdirSync(folder)).toStrictEqual([]);
  });
});
