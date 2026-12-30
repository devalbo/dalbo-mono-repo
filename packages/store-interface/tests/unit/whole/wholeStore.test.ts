import {
  backupHoldsSchema,
  cantTakeWhySchema,
  copiedSchema,
  keptAtSchema,
  leftSchema,
  madeWholeSchema,
  rowOfASchema,
  takesAnything,
  wholeAlone,
} from "dalbo-store-interface";
import { agentSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";

/** What every store looked after answers beside `StoreKeeping`: the contract's own examples (slice-062h). */

const ROW = { type: "sliceAdded", id: "14a-evJl0Kz9OiZcZLOoZg", author: "cl-b" };
const NOBODYS = { ...ROW, author: null };
const FACT = { sliceId: "slice-001", sliceName: "one" };
const LEFT = { row: ROW, fact: FACT, missingFrom: "evolu", why: "its-authors-to-copy" };
const COPIED = {
  is: "several",
  made: ["sqlite"],
  copied: [{ row: ROW, fact: FACT, to: "sqlite" }],
};
const FILE = { is: "in-the-folder", file: "dalbo-db.sqlite", beside: ["dalbo-db.sqlite-wal"] };

describe("what a store made whole says", () => {
  it.each([
    { what: "somebody's row", schema: rowOfASchema, given: ROW },
    { what: "nobody's row", schema: rowOfASchema, given: NOBODYS },
    { what: "a row copied", schema: copiedSchema, given: { row: ROW, fact: FACT, to: "sqlite" } },
    { what: "a row left to its author", schema: leftSchema, given: LEFT },
    {
      what: "a row left for having none",
      schema: leftSchema,
      given: { ...LEFT, row: NOBODYS, why: "has-no-author" },
    },
    { what: "one store, with nothing between", schema: madeWholeSchema, given: { is: "one" } },
    { what: "several, filled", schema: madeWholeSchema, given: { ...COPIED, left: [LEFT] } },
    { what: "why a row can't be taken", schema: cantTakeWhySchema, given: "too-big" },
    { what: "what a backup holds", schema: backupHoldsSchema, given: "its-secrets" },
    { what: "a store kept in the folder", schema: keptAtSchema, given: FILE },
    {
      what: "one kept elsewhere",
      schema: keptAtSchema,
      given: { is: "at-a-root", root: "/records/system-of-record" },
    },
  ])("can be $what", ({ schema, given }) => {
    // Act, Assert
    expect(schema.parse(given)).toStrictEqual(given);
  });
});

describe("what a store made whole never says", () => {
  it.each([
    {
      what: "a row of an author with no name",
      schema: rowOfASchema,
      given: { ...ROW, author: "" },
    },
    {
      what: "nobody's row, copied",
      schema: copiedSchema,
      given: { row: NOBODYS, fact: FACT, to: "sqlite" },
    },
    {
      what: "a row copied, without its fields",
      schema: copiedSchema,
      given: { row: ROW, to: "sqlite" },
    },
    {
      what: "a row copied to the pair",
      schema: copiedSchema,
      given: { row: ROW, fact: FACT, to: "parity" },
    },
    {
      what: "nobody's row, left to its author",
      schema: leftSchema,
      given: { ...LEFT, row: NOBODYS },
    },
    {
      what: "somebody's, left for having none",
      schema: leftSchema,
      given: { ...LEFT, why: "has-no-author" },
    },
    {
      what: "one store with rows copied",
      schema: madeWholeSchema,
      given: { is: "one", copied: [] },
    },
    { what: "several, not saying what's left", schema: madeWholeSchema, given: COPIED },
  ])("$what", ({ schema, given }) => {
    // Act, Assert
    expect(schema.safeParse(given).success).toBe(false);
  });
});

describe("what a store by itself never says", () => {
  it.each([
    { what: "a row that's lost", schema: cantTakeWhySchema, given: "lost" },
    { what: "a backup of a store's name", schema: backupHoldsSchema, given: "evolu" },
    {
      what: "a store out of the folder",
      schema: keptAtSchema,
      given: { ...FILE, file: "../dalbo-db.sqlite" },
    },
    { what: "one at no root", schema: keptAtSchema, given: { is: "at-a-root", root: "" } },
  ])("$what", ({ schema, given }) => {
    // Act, Assert
    expect(schema.safeParse(given).success).toBe(false);
  });
});

describe("one store by itself", () => {
  it.each([
    { what: "there", isThere: true, missing: [] },
    { what: "lost", isThere: false, missing: ["sqlite"] },
  ])("is $what, and has nothing to copy between", async ({ isThere, missing }) => {
    // Arrange
    const store = wholeAlone("sqlite", () => isThere);

    // Act
    const made = await store.madeWhole(agentSchema.parse("cl-b"));

    // Assert
    expect(store.missing()).toStrictEqual(missing);
    expect(made).toStrictEqual({ is: "one" });
  });
});

describe("a store that takes anybody's rows", () => {
  it("can't take none of them", async () => {
    // Act
    const cant = await takesAnything.cantTake();

    // Assert
    expect(cant).toStrictEqual([]);
  });
});
