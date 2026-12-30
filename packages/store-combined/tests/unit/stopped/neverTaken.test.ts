import type { DalboFacts, FactStore, Written } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { notesInMemory } from "#tests/helpers/notes.ts";
import { combining, ME, togetherBy, TRIO } from "#tests/helpers/together.ts";

/** A write that one store would never take, refused before it's noted and before any store has it (slice-062g, Design 5). */

const FACT = sliceAddedFact({});
const ROW = { id: idOf(FACT, ME), author: ME, fact: FACT };
const TOO_BIG = new Error("too big");

type Asks = (parity: FactStore<DalboFacts>) => Promise<Written>;

/** The three together, where Evolu would never take what it's asked. */
const refusing = () => {
  const atJson = vi.fn<() => Promise<void>>().mockResolvedValue();
  const neverInEvolu = vi.fn<() => Error | null>().mockReturnValue(TOO_BIG);
  const notes = notesInMemory({});
  const steps = { atJson, neverInEvolu };
  const told = { ...combining(), noting: notes.noting };
  return { ...togetherBy(steps, TRIO, told), atJson, neverInEvolu, notes };
};

describe("a write that a store would never take", () => {
  it.each<readonly [Asks]>([
    [(parity) => parity.write([FACT])],
    [(parity) => parity.keep([ROW])],
    [(parity) => parity.exclusive(() => parity.write([FACT]))],
  ])("is refused as that store's, noted nowhere and asked of none", async (asks) => {
    // Arrange
    const { parity, atJson, notes, holding } = refusing();

    // Act, Assert
    await expect(asks(parity)).rejects.toMatchObject({
      name: "StoreWriteError",
      store: "evolu",
      cause: TOO_BIG,
      heldBy: [],
    });
    expect(atJson).not.toHaveBeenCalled();
    expect(notes.begun).toStrictEqual([]);
    expect(holding()).toStrictEqual([]);
  });

  it("is asked of by its rows, each with its id and whose it is", async () => {
    // Arrange
    const { parity, neverInEvolu } = refusing();

    // Act, Assert
    await expect(parity.write([FACT])).rejects.toThrow("too big");
    expect(neverInEvolu).toHaveBeenCalledWith([ROW]);
  });
});
