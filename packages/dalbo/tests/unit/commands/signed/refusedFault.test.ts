import { shownWords } from "dalbo-brands";
import { agentSchema, factTypeNameSchema, heldStoreSchema, JSONL_FS } from "dalbo-facts";
import { StoreUndoFailedError } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { saidTogether } from "#shared-test/saidAs.ts";
import { refusedFault } from "#src/commands/signed/refusedFault.ts";

/** What a refused write's report says of the stores it was for. */

describe("a write whose own undo failed, on its way to every store", () => {
  it("is put down to the store that may hold it, and to no other", () => {
    // Arrange
    const error = new StoreUndoFailedError(JSONL_FS, shownWords("it may hold them"), {});
    const write = {
      me: agentSchema.parse("cl-vk7"),
      writeFailed: saidTogether(heldStoreSchema.options).writeFailed,
      types: [factTypeNameSchema.parse("sliceAdded")],
    };

    // Act
    const { fault } = refusedFault(error, write);

    // Assert
    expect(fault.stores).toStrictEqual([JSONL_FS]);
    expect(fault.writing?.stores.map(({ store, has }) => ({ store, has }))).toStrictEqual([
      { store: "sqlite", has: "not-kept" },
      { store: "evolu", has: "not-kept" },
      { store: JSONL_FS, has: "perhaps" },
    ]);
  });
});
