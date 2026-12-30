import { heldLockSchema } from "#src/basics/lockTiming.ts";
import { databaseStoreSchema } from "#src/stores/storeWhere.ts";
import { describe, expect, it } from "vitest";

describe("the lists the types of a lock and a database's store come from (slice-023e1)", () => {
  it("names the folder's lock, SQLite's and the pages', and nothing else", () => {
    // Act
    const locks = heldLockSchema.options;

    // Assert
    expect(locks).toStrictEqual(["folder", "sqlite", "pages"]);
  });

  it("names every store that's a database, never the repo's own files", () => {
    // Act
    const stores = databaseStoreSchema.options;

    // Assert
    expect(stores).toStrictEqual(["sqlite", "evolu"]);
  });
});
