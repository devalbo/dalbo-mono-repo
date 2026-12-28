import { LISTS } from "#tests/helpers/listed.ts";
import { describe, expect, it } from "vitest";
import { knownMigrations } from "#src/keeping/known.ts";
import { DALBO_SQLITE } from "#src/sqliteStore.ts";

describe("this dalbo's migrations", () => {
  it("are version 1's five, the sixth, the seventh and the eighth, by name and hash, as drizzle reads them", () => {
    // Act, Assert
    expect(knownMigrations(DALBO_SQLITE.migrations)).toStrictEqual(LISTS.own);
  });
});
