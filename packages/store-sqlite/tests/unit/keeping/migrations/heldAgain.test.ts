import { DatabaseSync } from "node:sqlite";
import { NODE_TIMING, waitOf } from "dalbo-facts/shared-test";
import { StoreListDiffersError } from "dalbo-store-interface";
import { DALBO_SQLITE, openSqliteStore } from "dalbo-store-sqlite";
import { describe, expect, it, vi } from "vitest";
import { madeFile } from "#tests/helpers/madeFile.ts";

const LAST_OUT =
  "DELETE FROM __drizzle_migrations WHERE id = (SELECT max(id) FROM __drizzle_migrations)";

describe("a store another dalbo changes between the look at it and its open", () => {
  it("is refused as it's opened, though its list was right when it was looked at", () => {
    // Arrange
    const file = madeFile();
    using other = new DatabaseSync(file);
    other.exec("PRAGMA wal_autocheckpoint = 0; CREATE TABLE last_write (x)");
    const closing = vi.spyOn(DatabaseSync.prototype, "close");
    closing.mockImplementationOnce(function closed(this: DatabaseSync) {
      closing.mockRestore();
      this.close();
      other.exec(LAST_OUT);
    });

    // Act, Assert
    expect(() => openSqliteStore(DALBO_SQLITE, file, null, waitOf(200), NODE_TIMING)).toThrow(
      StoreListDiffersError,
    );
  });
});
