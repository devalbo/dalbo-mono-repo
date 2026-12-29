import {
  type ListDiffers,
  listDiffersSchema,
  type ListFound,
  listFoundSchema,
  listHeldTo,
  migrationSchema,
  StoreListDiffersError,
} from "dalbo-store-interface";
import type { z } from "zod";
import { describe, expect, it } from "vitest";

/** A store's list held to this dalbo's: the same, each and in order, or why not (slice-062, Design 2). */

type Listed = z.input<typeof migrationSchema>;
const HASH = "a".repeat(64);
const ONE: Listed = { name: "20270101000001_a", hash: HASH };
const TWO: Listed = { name: "20270101000002_b", hash: HASH };
const THREE: Listed = { name: "20270101000003_c", hash: HASH };
const OWN = [ONE, TWO].map((each) => migrationSchema.parse(each));

const listOf = (...migrations: readonly Listed[]): ListFound =>
  listFoundSchema.parse({ is: "list", migrations });
const UNREADABLE = { is: "unreadable", why: "malformed", problem: { is: "sqlite", number: 11 } };

const diverged = ({ name }: Listed) => ({ is: "diverged", unknown: name });
const missing = (found: Extract<ListDiffers, { readonly is: "missing" }>["found"]) => ({
  is: "missing",
  found,
});

describe("a list held to this dalbo's", () => {
  it("is this dalbo's where it's the same, each and in order", () => {
    // Act, Assert
    expect(listHeldTo(listOf(ONE, TWO), OWN)).toBeNull();
  });
  it.each([
    { what: "shorter", list: listOf(ONE), differs: { is: "older", missing: [TWO.name] } },
    { what: "longer", list: listOf(ONE, TWO, THREE), differs: diverged(THREE) },
    { what: "another's", list: listOf(THREE), differs: diverged(THREE) },
    { what: "out of order", list: listOf(TWO, ONE), differs: diverged(TWO) },
    { what: "short of its first", list: listOf(TWO), differs: diverged(TWO) },
    {
      what: "of the same name, its SQL another's",
      list: listOf({ ...ONE, hash: "b".repeat(64) }),
      differs: diverged(ONE),
    },
    { what: "none", list: listFoundSchema.parse({ is: "none" }), differs: missing("none") },
    {
      what: "no file",
      list: listFoundSchema.parse({ is: "no-file" }),
      differs: missing("no-file"),
    },
    {
      what: "one that can't be read",
      list: listFoundSchema.parse(UNREADABLE),
      differs: UNREADABLE,
    },
  ])("differs where it's $what", ({ list, differs }) => {
    // Act
    const found = listHeldTo(list, OWN);

    // Assert
    expect(found).toStrictEqual(differs);
    expect(listDiffersSchema.parse(found)).toStrictEqual(differs);
  });
});

describe("why a list differs, as a schema takes it", () => {
  it.each([
    { is: "older", missing: [] },
    { is: "missing" },
    { is: "unreadable", why: "malformed" },
  ])("is never $is with nothing said of it", (differs) => {
    // Act, Assert
    expect(listDiffersSchema.safeParse(differs).success).toBe(false);
  });
});

describe("a store that isn't this dalbo's to use", () => {
  it.each([
    {
      differs: missing("none"),
      says: "sqlite's list of migrations isn't this dalbo's: missing",
    },
    { differs: UNREADABLE, says: "sqlite can't be read: malformed" },
  ])("is thrown with why, and says $says", ({ differs, says }) => {
    // Act
    const thrown = new StoreListDiffersError("sqlite", listDiffersSchema.parse(differs));

    // Assert
    expect(thrown).toMatchObject({
      name: "StoreListDiffersError",
      message: says,
      store: "sqlite",
      differs,
    });
  });
});
