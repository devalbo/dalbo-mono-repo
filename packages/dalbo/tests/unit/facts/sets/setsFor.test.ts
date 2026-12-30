import { describe, expect, it } from "vitest";
import { TAG_GROUPS } from "dalbo-vitest-preset";
import type { StoreSet, StoreSetup } from "#tests/helpers/sets/sets.contract.ts";
import { setsFor, storeSetupOf } from "#tests/helpers/sets/which/setsFor.ts";

/** Which store sets each scenario runs on, by its tag and the run (slice-031d, SETS-1): the contract's table, written again. */

const ALL_FOUR: readonly StoreSet[] = ["sqlite", "evolu", "jsonl-fs", "all-together"];
const TABLE: readonly (readonly [StoreSetup, readonly StoreSet[], readonly StoreSet[]])[] = [
  ["any", ["all-together"], ALL_FOUR],
  ["each", ALL_FOUR, ALL_FOUR],
  ["with-sqlite", ["all-together"], ["sqlite", "all-together"]],
  ["with-evolu", ["all-together"], ["evolu", "all-together"]],
  ["with-json", ["all-together"], ["jsonl-fs", "all-together"]],
  ["folder-lock", ["all-together"], ["evolu", "jsonl-fs", "all-together"]],
  ["without-json", ["sqlite", "evolu"], ["sqlite", "evolu"]],
  ["not-json-alone", ["all-together"], ["sqlite", "evolu", "all-together"]],
  ["single", ["sqlite", "evolu", "jsonl-fs"], ["sqlite", "evolu", "jsonl-fs"]],
  ["sqlite-only", ["sqlite"], ["sqlite"]],
  ["evolu-only", ["evolu"], ["evolu"]],
  ["json-only", ["jsonl-fs"], ["jsonl-fs"]],
  ["all-together", ["all-together"], ["all-together"]],
  ["sqlite-and-evolu", ["all-together"], ["all-together"]],
  ["none", ["all-together"], ["all-together"]],
];

describe("the store sets a scenario runs on", () => {
  it("has a row for every tag there is", () => {
    // Assert
    expect(TABLE.map(([setup]) => setup).toSorted()).toStrictEqual(
      TAG_GROUPS["store-setup"].options.toSorted(),
    );
  });

  it.each(TABLE)("%s", (setup, check, whole) => {
    // Act, Assert
    expect([...setsFor(setup, "check")]).toStrictEqual(check);
    expect([...setsFor(setup, "quick")]).toStrictEqual(check);
    expect([...setsFor(setup, "whole")]).toStrictEqual(whole);
    expect([...setsFor(setup, "daily")]).toStrictEqual(whole);
  });

  it("are by its own tag, with an @ or without, and any where it has none", () => {
    // Act, Assert
    expect(storeSetupOf(["@slice:031d", "@store-setup:each"])).toBe("each");
    expect(storeSetupOf(["store-setup:none"])).toBe("none");
    expect(storeSetupOf(["@slice:031d"])).toBe("any");
    expect(() => storeSetupOf(["@store-setup:trio"])).toThrow("Invalid option");
  });
});
