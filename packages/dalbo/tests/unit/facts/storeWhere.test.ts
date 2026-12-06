import { describe, expect, it } from "vitest";
import { repoIdSchema, STORE_FILES, storeWhereSchema } from "../../../src/facts/storeWhere.ts";

describe("where a store is", () => {
  it("names a repo by the first 12 hex digits of its first commit", () => {
    expect(repoIdSchema.safeParse("a5e9d7879587").success).toBe(true);
    expect(repoIdSchema.safeParse("a5e9d78").success).toBe(false);
    expect(repoIdSchema.safeParse("A5E9D7879587").success).toBe(false);
  });

  it("reads a folder, a repo id (or none, under TEST_DALBO_STORE_DIR) and a kind", () => {
    const where = { folder: "/home/me/.local/share/dalbo/a5e9d7879587", repoId: "a5e9d7879587" };
    expect(storeWhereSchema.parse({ ...where, kind: "sqlite" })).toEqual({
      ...where,
      kind: "sqlite",
    });
    expect(storeWhereSchema.safeParse({ ...where, repoId: null, kind: "evolu" }).success).toBe(
      true,
    );
    expect(storeWhereSchema.safeParse({ ...where, kind: "postgres" }).success).toBe(false);
  });

  it("keeps each store under a name based on dalbo's", () => {
    expect(Object.values(STORE_FILES).filter((name) => !name.startsWith("dalbo-db"))).toEqual([]);
  });
});
