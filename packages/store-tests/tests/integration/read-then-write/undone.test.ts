import { addNumbered, ALONE, numbered } from "#tests/helpers/readThenWrite/numbered.ts";
import { AGENT_A, AGENT_B } from "#tests/helpers/readThenWrite/stage.ts";
import { dalboOn, pageless } from "#tests/helpers/readThenWrite/inMemory.ts";
import { describe, expect, it } from "vitest";
import { NONE } from "#tests/helpers/readThenWrite/told.ts";
import { sliceAddedFact } from "dalbo-facts/shared-test";

/** A row that was read and is then undone, as where a disk fails at a write's last step (slice-033c, Designs 3 and 4). */

describe("a row read, and undone before the lock is had, none come since", () => {
  it(
    "isn't decided by, so its number is given again",
    { tags: ["test-id:I-UNDONE-01", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      const storage = pageless();
      const reads = await dalboOn(storage, AGENT_A);
      const undoes = await dalboOn(storage, AGENT_B);
      const hasRead = Promise.withResolvers<null>();
      const isWritten = Promise.withResolvers<null>();

      // Act
      const undoing = undoes.store.locking(async (hold) => {
        const written = await undoes.store.writeHeld(
          [sliceAddedFact({ sliceName: numbered(NONE) })],
          hold,
        );
        isWritten.resolve(null);
        await hasRead.promise;
        await written.undo();
      });
      await isWritten.promise;
      const { answer } = await addNumbered(reads.store, {
        ...ALONE,
        beforeTheLock: async () => {
          hasRead.resolve(null);
          await undoing;
        },
      });
      const slices = await reads.store.list("sliceAdded");

      // Assert
      expect(answer).toStrictEqual({ before: 1, decidedBy: 0 });
      expect(slices.map(({ sliceName }) => sliceName)).toStrictEqual([numbered(NONE)]);
    },
  );
});
