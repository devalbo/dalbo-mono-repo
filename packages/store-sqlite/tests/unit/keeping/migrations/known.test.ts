import { knownMigrations, DALBO_SQLITE } from "dalbo-store-sqlite";
import { LISTS } from "#tests/helpers/listed.ts";
import { describe, expect, it } from "vitest";

describe("this dalbo's migrations", () => {
  it("are version 1's five, the sixth, the seventh and the eighth, by name and hash, as drizzle reads them", () => {
    // Act, Assert
    expect(knownMigrations(DALBO_SQLITE.migrations)).toStrictEqual(LISTS.own);
  });
});
