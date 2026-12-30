import { JSONL_FS, storeFolderSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { inFolderOf } from "#src/commands/store/refusing/keptWhere.ts";
import { fakeContext } from "#tests/helpers/fakeContext.ts";

/** A refusal names a store's own files, so one whose files are elsewhere is never given another's (slice-062h, Design 8). */

const FOLDER = storeFolderSchema.parse("/store");

describe("the store that a folder keeps in itself, by its name", () => {
  it("is itself, with its file and what's kept beside it", async () => {
    // Arrange
    const { ctx } = fakeContext({});

    // Act
    const found = await inFolderOf(ctx, FOLDER, "sqlite");

    // Assert
    expect(found).toMatchObject({
      store: "sqlite",
      keptAt: {
        file: "dalbo-db.sqlite",
        beside: ["dalbo-db.sqlite-wal", "dalbo-db.sqlite-shm"],
      },
    });
  });

  it("is refused where that store is kept elsewhere", async () => {
    // Arrange
    const { ctx } = fakeContext({});

    // Act
    const found = inFolderOf(ctx, FOLDER, JSONL_FS);

    // Assert
    await expect(found).rejects.toThrow("jsonl-fs isn't kept in the store's folder");
  });
});
