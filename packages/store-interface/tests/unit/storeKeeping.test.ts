import { describe, expect, it } from "vitest";
import { listFoundSchema, migrationSchema } from "#src/storeKeeping.contract.ts";

/** What a store's list of migrations can be found to be: the contract's own examples (slice-062a). */

const MIGRATION = { name: "20261222200353_facts", hash: "a".repeat(64) };

describe("a migration", () => {
  it("is known by its name and its hash, both", () => {
    // Act, Assert
    expect(migrationSchema.parse(MIGRATION)).toStrictEqual(MIGRATION);
    expect(migrationSchema.safeParse({ name: MIGRATION.name }).success).toBe(false);
    expect(migrationSchema.safeParse({ ...MIGRATION, hash: "a" }).success).toBe(false);
  });
});

describe("a store's list, as it's found", () => {
  it.each([
    { is: "no-file" },
    { is: "none" },
    { is: "list", migrations: [MIGRATION] },
    { is: "unreadable", why: "file is not a database", problem: { is: "sqlite", number: 26 } },
  ])("can be $is", (found) => {
    // Act, Assert
    expect(listFoundSchema.parse(found)).toStrictEqual(found);
  });

  it.each([
    { what: "a list with nothing in it", found: { is: "list", migrations: [] } },
    { what: "unreadable, with no reason", found: { is: "unreadable" } },
    { what: "unreadable, with no problem", found: { is: "unreadable", why: "malformed" } },
  ])("is never $what", ({ found }) => {
    // Act, Assert
    expect(listFoundSchema.safeParse(found).success).toBe(false);
  });
});
