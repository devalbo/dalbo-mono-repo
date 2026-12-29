import { StoreUndoFailedError } from "dalbo-store-interface";
import { agentSchema } from "dalbo-facts";
import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { jsonStorage } from "#tests/helpers/madeUp.ts";

/** A write the computer doesn't let the JSON store make (slice-062d): it says which store it was, and what the computer said. */

const AUTHOR = agentSchema.parse("cl-rp1");
const SAID = "EACCES: permission denied, open '/root/store'";
const NODES = Object.assign(new Error(SAID), { code: "EACCES" });
const REFUSED = { name: "JsonRefusedError", store: "jsonl-fs", message: SAID, cause: NODES };

/** A store with a slice in it, and the file operations its next write makes. */
const started = async () => {
  const storage = jsonStorage();
  const store = await storage.open(AUTHOR);
  await store.write([sliceAddedFact()]);
  return { store, ops: storage.last().ops };
};

describe("a write that the computer refuses the JSON store, before any of it is kept", () => {
  it("is the JSON store's at the note of its pages, in the computer's words", async () => {
    // Arrange
    const { store, ops } = await started();
    vi.spyOn(ops, "writeWhole").mockRejectedValueOnce(NODES);

    // Act
    const written = store.write([stateSetFact()]);

    // Assert
    await expect(written).rejects.toMatchObject(REFUSED);
  });

  it("is the JSON store's at its journal, which is written after the note", async () => {
    // Arrange
    const { store, ops } = await started();
    const { writeWhole } = ops;
    vi.spyOn(ops, "writeWhole").mockImplementationOnce(writeWhole).mockRejectedValueOnce(NODES);

    // Act
    const written = store.write([stateSetFact()]);

    // Assert
    await expect(written).rejects.toMatchObject(REFUSED);
  });
});

describe("a write that the computer refuses the JSON store at a log", () => {
  it("is the JSON store's, and none of it is kept", async () => {
    // Arrange
    const { store, ops } = await started();
    vi.spyOn(ops, "append").mockRejectedValueOnce(NODES);

    // Act
    const written = store.write([stateSetFact()]);

    // Assert
    await expect(written).rejects.toMatchObject(REFUSED);
    await expect(store.list("sliceStateSet")).resolves.toStrictEqual([]);
  });

  it("is as it was thrown where it wasn't the computer that refused it", async () => {
    // Arrange
    const { store, ops } = await started();
    const other = new Error("a fault of dalbo's own");
    vi.spyOn(ops, "append").mockRejectedValueOnce(other);

    // Act
    const written = store.write([stateSetFact()]);

    // Assert
    await expect(written).rejects.toBe(other);
  });

  it("is a failed undo's where that was refused as well", async () => {
    // Arrange
    const { store, ops } = await started();
    vi.spyOn(ops, "append").mockRejectedValueOnce(NODES);
    vi.spyOn(ops, "remove").mockRejectedValueOnce(NODES);

    // Act
    const written = store.write([stateSetFact()]);

    // Assert
    await expect(written).rejects.toThrow(StoreUndoFailedError);
  });
});
