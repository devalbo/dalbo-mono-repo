import { type HeldStore, heldStoreSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { wholeRun } from "#src/commands/store/migrating/whole/wholeRun.ts";
import type { FakeOptions } from "#tests/helpers/fakeContext.ts";
import { dataOf } from "#tests/helpers/plainError.ts";
import { type FolderSeen, SET_UP } from "#tests/helpers/storeConfigs.ts";
import {
  EVOLU_OLDER,
  migrated,
  seenWith,
} from "#tests/unit/commands/store/migrating/storesBehind.ts";
import { FOURTH, KEPT, keptTo } from "#tests/unit/commands/store/migrating/whole/leftThere.ts";
import { underOf } from "#tests/unit/commands/store/migrating/whole/underOf.ts";

/** Which stores a run looks at that names one (slice-062h, Design 5). */

const { sqlite: SQLITE, evolu: EVOLU } = heldStoreSchema.enum;

/** The stores that a run naming `named` goes over. */
const goneOver = async (
  seen: FolderSeen,
  named: HeldStore,
  more: FakeOptions,
): Promise<readonly HeldStore[]> => {
  const { result } = await underOf(seen, more, (under) => wholeRun(under, named));
  const { each, lost } = dataOf(result).scope.plan;
  return [...each, ...lost].map(({ of }) => of.store);
};

describe("a run that names one store", () => {
  it("is of that one alone, where every store is current", async () => {
    // Act
    const over = await goneOver(SET_UP, EVOLU, {});

    // Assert
    expect(over).toStrictEqual([EVOLU]);
  });

  it("is of them all, where it's the last to be brought up", async () => {
    // Act
    const over = await goneOver(EVOLU_OLDER, EVOLU, {});

    // Assert
    expect(over).toStrictEqual([SQLITE, EVOLU]);
  });

  it("is of them all, where another is lost", async () => {
    // Arrange
    const seen: FolderSeen = { ...SET_UP, [SQLITE]: "absent" };

    // Act
    const over = await goneOver(seen, EVOLU, {});

    // Assert
    expect(over).toStrictEqual([EVOLU, SQLITE]);
  });
});

describe("a run that names one store, with more at stake than that one", () => {
  it("is of them all, where a run to an older version stopped, since its rows may be nowhere else", async () => {
    // Act
    const over = await goneOver(SET_UP, EVOLU, {
      migrateLeft: { is: "left", kept: { ...keptTo(FOURTH), rows: [] } },
    });

    // Assert
    expect(over).toStrictEqual([SQLITE, EVOLU]);
  });

  it("makes none of the others whole, where another is still to be brought up", async () => {
    // Arrange
    const asked = new Set<readonly HeldStore[]>();

    // Act
    const { result } = await underOf(seenWith([SQLITE, EVOLU]), {}, (under) => {
      const { ctx } = under;
      const wholeOf: typeof ctx.facts.wholeOf = (whole) => {
        asked.add(whole.missing);
        return ctx.facts.wholeOf(whole);
      };
      return wholeRun({ ...under, ctx: { ...ctx, facts: { ...ctx.facts, wholeOf } } }, SQLITE);
    });

    // Assert
    expect(dataOf(result).scope.isPart).toBe(true);
    expect([...asked]).toStrictEqual([]);
  });
});

/** What an earlier run kept, as stores are brought up one by one; it stopped, or it named one and is done. */
const BEGUN: Pick<FakeOptions, "migrateLeft"> = {
  migrateLeft: { is: "left", kept: { ...KEPT, rows: [] } },
};

describe("a run that names one store, where what an earlier one kept is there still", () => {
  it("says that one's current, and leaves what was kept, where only another is older", async () => {
    // Act
    const { fake, words } = await migrated(EVOLU_OLDER, { ...BEGUN, store: SQLITE });

    // Assert
    expect(words).toBe("dalbo: sqlite: already current");
    expect(fake.layout.migrated).toStrictEqual([]);
  });

  it("doesn't call that a run that stopped, as one that names none does", async () => {
    // Act
    const last = await migrated(EVOLU_OLDER, { ...BEGUN, store: EVOLU });
    const all = await migrated(EVOLU_OLDER, BEGUN);

    // Assert
    expect(last.words).toMatch(/^dalbo: evolu is the last to be brought up/u);
    expect(all.words).toMatch(/^dalbo: a run that stopped at \S+ is finished\n/u);
  });
});
