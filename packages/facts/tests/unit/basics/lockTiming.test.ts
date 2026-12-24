import { describe, expect, it } from "vitest";
import { heldLockSchema } from "../../../src/basics/lockTiming.ts";
import { databaseStoreSchema } from "../../../src/stores/storeWhere.ts";

describe("the lists the types of a lock and a database's store come from (slice-023e1)", () => {
  it("names the folder's lock and SQLite's, and nothing else", () => {
    expect(heldLockSchema.options).toEqual(["folder", "sqlite"]);
  });

  it("names every store that's a database, never the repo's own files", () => {
    expect(databaseStoreSchema.options).toEqual(["sqlite", "evolu"]);
  });
});
