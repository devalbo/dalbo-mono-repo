import { type DalboFacts, type FactStore, JSONL_FS } from "dalbo-facts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { trioOf } from "#tests/helpers/sets/trio.ts";

/** SQLite's write failing between the others' and its COMMIT, as its savepoint is let go (slice-033d2, Design 2). */

const FULL = new Error("disk full");
const FACT = sliceAddedFact();

describe("SQLite failing once the others have stored, before its COMMIT", () => {
  it.each([
    { how: "a write", write: (store: FactStore<DalboFacts>) => store.write([FACT]) },
    {
      how: "a write in exclusive",
      write: (store: FactStore<DalboFacts>) => store.exclusive(() => store.write([FACT])),
    },
  ])("says the others hold it, and they do: $how", async ({ write }) => {
    // Arrange
    const trio = await trioOf({
      afterOthers: () => {
        throw FULL;
      },
    });

    // Act
    const writing = write(trio.parity);

    // Assert
    const said = { store: "sqlite", heldBy: [JSONL_FS, "evolu"] };
    await expect(writing).rejects.toMatchObject(said);
    await expect(trio.sqlite.list("sliceAdded")).resolves.toHaveLength(0);
    await expect(trio.evolu.list("sliceAdded")).resolves.toHaveLength(1);
    await expect(trio.json.list("sliceAdded")).resolves.toHaveLength(1);
  });
});
