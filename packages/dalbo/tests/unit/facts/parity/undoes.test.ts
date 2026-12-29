import { type DalboFacts, FACTS, type FactStore } from "dalbo-facts";
import { memoryStore } from "dalbo-facts/shared-test";
import type { WriteHoldingStore, WriteUndoingStore } from "dalbo-store-interface";
import { describe, expect, expectTypeOf, it } from "vitest";
import type { ParityParts } from "#src/facts/parity/writes.ts";
import { AUTHOR } from "#tests/helpers/across/partsInMemory.ts";

/** What the trio asks of the store written to before the others: that its write can be undone (slice-062c, Design 7). */

type Undone = NonNullable<ParityParts<DalboFacts>["json"]>;

describe("the trio's store written first", () => {
  it("is one whose write can be undone: another doesn't compile there", () => {
    // Arrange
    const plain = memoryStore(FACTS, new Map(), AUTHOR);

    // Act, Assert
    expect(plain).not.toHaveProperty("locking");
    expectTypeOf<WriteUndoingStore<DalboFacts>>().toExtend<Undone>();
    expectTypeOf<typeof plain>().not.toExtend<Undone>();
    expectTypeOf<FactStore<DalboFacts>>().not.toExtend<Undone>();
    expectTypeOf<WriteHoldingStore<DalboFacts>>().not.toExtend<Undone>();
  });
});
