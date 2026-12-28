import { chmodSync } from "node:fs";
import { TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { StoreUnwritableError } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { readMigrations } from "#src/keeping/migrations.ts";
import { madeFile } from "#tests/helpers/madeFile.ts";

describe("a store's file that can't be written, on disk", () => {
  it("isn't taken for one that's no database when its list is read", async () => {
    // Arrange
    const file = madeFile();
    chmodSync(file, 0o444);

    // Act, Assert
    await expect(readMigrations(file, TEN_SECONDS, NODE_TIMING)).rejects.toThrow(
      StoreUnwritableError,
    );

    // Arrange
    chmodSync(file, 0o644);

    // Act, Assert
    await expect(readMigrations(file, TEN_SECONDS, NODE_TIMING)).resolves.toHaveProperty(
      "migrations",
    );
  });
});
