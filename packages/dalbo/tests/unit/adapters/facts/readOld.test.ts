import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { relayAddressSchema } from "dalbo-facts";
import { wsAt } from "dalbo-facts/shared-test";
import { makeVersionOne } from "#tests/helpers/older/versionOne.ts";
import { freshFolder, realFacts } from "./given.ts";

const PAIR: readonly ("sqlite" | "evolu")[] = ["sqlite", "evolu"];

describe("factsOver, for facts migrate's rebuild (slice-003a2a)", () => {
  it("reads a version-1 store by its kind, each from its own file in the folder", async () => {
    // Arrange
    const folder = freshFolder();
    await makeVersionOne(folder, "parity", relayAddressSchema.parse(wsAt("localhost:9/")));
    const facts = realFacts();

    // Act, Assert
    for (const store of PAIR) {
      const old = await facts.readOld(folder, store);
      expect(old.slice.map(({ slice }) => slice).toSorted()).toStrictEqual([
        "slice-001",
        "slice-002",
      ]);
    }
    expect(facts.rebuilding(folder).at).toBe(join(folder, "dalbo-store-migrating"));
  });
});
