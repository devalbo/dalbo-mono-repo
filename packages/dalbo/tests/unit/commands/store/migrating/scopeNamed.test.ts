import { type HeldStore, heldStoreSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { wholeRun } from "#src/commands/store/migrating/whole/wholeRun.ts";
import { dataOf } from "#tests/helpers/plainError.ts";
import { type FolderSeen, SET_UP } from "#tests/helpers/storeConfigs.ts";
import { EVOLU_OLDER } from "#tests/unit/commands/store/migrating/storesBehind.ts";
import { underOf } from "#tests/unit/commands/store/migrating/whole/underOf.ts";

/** Which stores a run looks at that names one (slice-062h, Design 5). */

const { sqlite: SQLITE, evolu: EVOLU } = heldStoreSchema.enum;

/** The stores that a run naming `named` goes over. */
const goneOver = async (seen: FolderSeen, named: HeldStore): Promise<readonly HeldStore[]> => {
  const { result } = await underOf(seen, {}, (under) => wholeRun(under, named));
  const { each, lost } = dataOf(result).scope.plan;
  return [...each, ...lost].map(({ of }) => of.store);
};

describe("a run that names one store", () => {
  it("is of that one alone, where every store is current", async () => {
    // Act
    const over = await goneOver(SET_UP, EVOLU);

    // Assert
    expect(over).toStrictEqual([EVOLU]);
  });

  it("is of them all, where it's the last to be brought up", async () => {
    // Act
    const over = await goneOver(EVOLU_OLDER, EVOLU);

    // Assert
    expect(over).toStrictEqual([SQLITE, EVOLU]);
  });

  it("is of them all, where another is lost", async () => {
    // Arrange
    const seen: FolderSeen = { ...SET_UP, [SQLITE]: "absent" };

    // Act
    const over = await goneOver(seen, EVOLU);

    // Assert
    expect(over).toStrictEqual([EVOLU, SQLITE]);
  });
});
