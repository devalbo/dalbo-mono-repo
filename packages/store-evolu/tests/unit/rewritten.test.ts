import { NEW, VK7, oneSlice } from "#tests/helpers/oneSlice.ts";
import { describe, expect, it } from "vitest";
import { DALBO_EVOLU } from "#src/evoluStore.ts";
import { appIn } from "#src/node/app.ts";
import { type DalboFacts, factTypeNameSchema } from "dalbo-facts";
import { lookOver } from "#src/evoluLook.ts";
import { rewriterOver } from "#src/evoluWriter.ts";
import { stateSetFact } from "dalbo-facts/shared-test";

/** Rows an older dalbo wrote, taken away and written again in the author's own database. */

describe("the rows of an older dalbo rewritten (slice-012c, R8)", () => {
  it(
    "marks those named deleted and writes those given, in one batch",
    { tags: ["test-id:U-EVOLU-REWRITTEN-01", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const folder = await oneSlice();
      await using app = await appIn(DALBO_EVOLU.tables, folder, VK7);
      const { list } = lookOver(DALBO_EVOLU, app.evolu, app.group);
      const type = factTypeNameSchema.parse("sliceAdded");
      const held = await list("sliceAdded");
      const gone = held.map(({ id }) => ({ type, id }));

      // Act, Assert
      expect(gone).toHaveLength(1);

      // Arrange
      const rewrite = rewriterOver<DalboFacts>(app.evolu, DALBO_EVOLU.tables, app.group, VK7);

      // Act, Assert
      await expect(rewrite(gone, new Map([[NEW, stateSetFact()]]))).resolves.toStrictEqual([NEW]);
      await expect(list("sliceAdded")).resolves.toStrictEqual([]);

      // Act
      const written = await list("sliceStateSet");

      // Assert
      expect(written.map(({ id }) => id)).toStrictEqual([NEW]);
    },
  );
});
