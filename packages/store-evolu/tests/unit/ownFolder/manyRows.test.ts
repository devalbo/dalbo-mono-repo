import { createQueryBuilder } from "@evolu/common";
import { type FactId, factIdSchema, factTypeNameSchema } from "dalbo-facts";
import { DALBO_EVOLU, type EvoluFolder } from "dalbo-store-evolu";
import { describe, expect, it } from "vitest";
import { evoluRewritten } from "#src/node/keeping/evoluRewritten.ts";
import { inDatabase } from "#src/node/keeping/inDatabase.ts";
import { running } from "#tests/helpers/evoluFolder.ts";
import { oneSlice, VK7 } from "#tests/helpers/oneSlice.ts";

/** Rows taken out by more ids than one statement of SQLite's takes, and none marked gone twice (slice-062b, by cl-vk7/855). */

const SLICE_ADDED = factTypeNameSchema.parse("sliceAdded");
/** Past SQLite's 32,766. */
const MANY: readonly FactId[] = Array.from({ length: 33_000 }, (_, at) =>
  factIdSchema.parse(`${String(at).padStart(21, "0")}A`),
);

/** Every slice's row there is, with when Evolu last wrote it: one that's marked gone is still a row. */
const slicesIn = (folder: EvoluFolder) =>
  inDatabase(DALBO_EVOLU.tables, { folder, author: VK7 }, ({ evolu }) =>
    evolu.loadQuery(
      createQueryBuilder(DALBO_EVOLU.tables)((db) =>
        db.selectFrom("sliceAdded").select(["id", "isDeleted", "updatedAt"]),
      ),
    ),
  );
const takenOut = (folder: EvoluFolder, ids: readonly FactId[]) => {
  const gone = ids.map((id) => ({ type: SLICE_ADDED, id }));
  const into = { tables: DALBO_EVOLU.tables, folder, running };
  return evoluRewritten(into, { runner: VK7, gone, rows: [] });
};

describe("rows taken out of Evolu's store", () => {
  it(
    "may be more than one statement names: the one that's held is found among them",
    { tags: ["test-id:U-EVOLU-MANY-01"] },
    async () => {
      // Arrange
      const folder = await oneSlice();
      const [held] = await slicesIn(folder);

      // Act
      await takenOut(folder, [...MANY, factIdSchema.parse(held?.id)]);

      // Assert
      const left = await slicesIn(folder);
      expect(left).toMatchObject([{ id: held?.id, isDeleted: 1 }]);
    },
  );

  it(
    "aren't marked again once they're gone: nothing more is written, so nothing more syncs",
    { tags: ["test-id:U-EVOLU-MANY-02", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const folder = await oneSlice();
      const [held] = await slicesIn(folder);
      const ids = [factIdSchema.parse(held?.id)];
      await takenOut(folder, ids);
      const before = await slicesIn(folder);

      // Act
      await takenOut(folder, ids);

      // Assert
      const after = await slicesIn(folder);
      expect(before).toMatchObject([{ isDeleted: 1 }]);
      expect(after).toStrictEqual(before);
    },
  );
});
