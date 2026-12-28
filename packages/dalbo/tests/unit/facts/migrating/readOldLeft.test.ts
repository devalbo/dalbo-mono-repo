import { readdirSync } from "node:fs";
import { relayAddressSchema, storeFolderSchema } from "dalbo-facts";
import { wsAt } from "dalbo-facts/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { readOldSqlite } from "#src/facts/migrating/readOld.ts";
import { makeVersionOne, VERSION_1_FACTS } from "#tests/helpers/older/versionOne.ts";
import { keptIn } from "#tests/helpers/sqlite/kept.ts";

/** What reading a version-1 store leaves (slice-062a; cl-vk7's case). */

const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

describe("what's left after a version-1 store is read", () => {
  it("is no copy", async () => {
    // Arrange
    const store = tempFolder("dalbo-v1-left-");
    await makeVersionOne(store, "sqlite", NO_RELAY, undefined, VERSION_1_FACTS);
    const temp = tempFolder("dalbo-temp-");
    vi.stubEnv("TMPDIR", temp);

    // Act
    const old = await readOldSqlite(storeFolderSchema.parse(store), keptIn);
    vi.unstubAllEnvs();

    // Assert
    expect(old.slice).toHaveLength(2);
    expect(readdirSync(temp)).toStrictEqual([]);
  });
});
