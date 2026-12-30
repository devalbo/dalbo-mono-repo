import { type Agent, factTypeNameSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import { ALBO1, OLD_MESSAGES, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { EVOLU_OLDER, SQLITE_OLDER } from "#tests/unit/commands/store/migrating/storesBehind.ts";
import { EVOLU, SQLITE, withRows } from "./leftThere.ts";
import { refusedBy } from "./ranOver.ts";

/** A run of `facts migrate` over every store, refused for a row it can't bring up (slice-062h, Design 9). */

type CantTake = StoreToMigrate["keeping"]["cantTake"];

type NotTaken = Awaited<ReturnType<CantTake>>[number];

/** A store that finds every row over its size. */
const cantTake: CantTake = (_runner, rows) =>
  Promise.resolve(
    rows.map(({ id, author, fact }): NotTaken => ({
      row: { id, author, type: factTypeNameSchema.parse(fact.type) },
      why: "too-big",
    })),
  );

/** Stores that each have the old messages, all of them `author`'s. */
const rowsOf = (author: Agent): ReturnType<typeof withRows> =>
  withRows(() => Promise.resolve(OLD_MESSAGES.map((row) => ({ ...row, author }))));

describe("rows that no run can work out", () => {
  it("is a row that two stores have as two authors'", async () => {
    // Act
    const { layout, said } = await refusedBy(SQLITE_OLDER, {
      toMigrate: (asked) => [
        ...rowsOf(ALBO1)({ ...asked, holds: [SQLITE] }),
        ...rowsOf(VK7)({ ...asked, holds: [EVOLU] }),
      ],
    });

    // Assert
    expect(said.code).toBe("STORE_PARITY");
    expect(layout.migrated).toStrictEqual([]);
  });

  it("is a row held in its old form that its store can't take anew", async () => {
    // Arrange
    const stores = withRows(() => Promise.resolve(OLD_MESSAGES));

    // Act
    const { layout, said } = await refusedBy(EVOLU_OLDER, {
      toMigrate: (asked) =>
        stores(asked).map((each) => ({ ...each, keeping: { ...each.keeping, cantTake } })),
    });

    // Assert
    expect(said.message).toMatch(/written anew it's over the size/u);
    expect(layout.migrated).toStrictEqual([]);
  });
});
