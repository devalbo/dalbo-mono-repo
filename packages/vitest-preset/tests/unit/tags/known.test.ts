import { describe, expect, it } from "vitest";
import { tagOf } from "../../../src/tags/tagOf.ts";
import { storeSetupSchema, TAG_GROUPS, testTagSchema } from "../../../src/tags/tags.contract.ts";

/** The one list: each group's values, and one of each that isn't (slice-031f, TAG-01). */

type Table = Readonly<Record<keyof typeof TAG_GROUPS, readonly unknown[]>>;
const IDS = ["TX-02", "IMPORT-R9a", "LABEL-08c1", "LABEL-BUILD-01", "SCAN-REPO-11", "START-31b"];
const TYPED = ["U-JOURNAL-TORN", "P-RENDER", "I-STORE", "E-SLICE", "T-MANY", "C-A-1"];
const TAKEN: Table = {
  slice: ["012d", "002a3a", "031"],
  "test-id": [...IDS, ...TYPED],
  command: ["sliks-tx", "poll", "commit-msg"],
  "test-type": ["unit", "property", "integration", "e2e", "stress"],
  "test-phase": ["quick+", "check+", "daily+", "by-hand"],
  "blocked-by": ["slice-002e", "item-12"],
  flaky: ["unknown", "load", "timing", "order", "relay"],
  "store-setup": storeSetupSchema.options,
  joins: ["checkpoints+its-fake", "dalbo+store-sqlite"],
};
const REFUSED: Table = {
  slice: ["12", "slice-012", "012D", ""],
  "test-id": ["S-LOCK-HELD", "tx-02", "TX", "U-1a", "02", "X-Y", "TX-02 "],
  command: ["sliks tx", "Poll", "--changed", "tx-"],
  "test-type": ["units", "Unit", "", "seams"],
  "test-phase": ["check", "chek+", "daily", "landing+"],
  "blocked-by": ["002e", "item-0", "item-012", "slice-2"],
  flaky: ["yes", "network"],
  "store-setup": ["sqlite", "trio", "with-sqlite:only"],
  joins: ["git", "git+git", "its-fake+checkpoints", "a+b+c"],
};

const pairs = (table: Table) =>
  Object.entries(table).flatMap(([group, values]) =>
    values.map((value) => `${group}:${String(value)}`),
  );

describe("a tag", () => {
  it.each(pairs(TAKEN))("is taken: %s", (tag) => {
    // Act, Assert
    expect(testTagSchema.safeParse(tag).success).toBe(true);
  });

  it.each([...pairs(REFUSED), "TX-02", "store:any", ":any", "slice", "@slice:012d"])(
    "is refused: %s",
    (tag) => {
      // Act, Assert
      expect(testTagSchema.safeParse(tag).error?.issues[0]?.message).toBe(
        "a tag is group:value, both from the list",
      );
    },
  );

  it("is the same made as read", () => {
    // Act, Assert
    expect(tagOf("store-setup", "with-json")).toBe(testTagSchema.parse("store-setup:with-json"));
    expect(tagOf("test-phase", "daily+")).toBe(testTagSchema.parse("test-phase:daily+"));
  });
});
