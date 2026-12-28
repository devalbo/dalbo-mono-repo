import { describe, expect, it } from "vitest";
import {
  type HeldRows,
  type OneStore,
  type Row,
  rowSchema,
  storesOf,
} from "#tests/stress/running/held.ts";
import { rowsBeyond } from "#tests/stress/trying/killedTry.ts";

/** What a stress case reads of its stores, and what a killed write left in each (slices 031e and 057j). */

const row = (id: "was" | "new" | "ran", type: "slikWritten" | "commandRan") =>
  rowSchema.parse({ id, type });

describe("the stores of a case", () => {
  it.each<{ readonly set: Parameters<typeof storesOf>[0]; readonly stores: readonly OneStore[] }>([
    { set: "all-together", stores: ["sqlite", "evolu", "jsonl-fs"] },
    { set: "sqlite", stores: ["sqlite"] },
    { set: "evolu", stores: ["evolu"] },
    { set: "jsonl-fs", stores: ["jsonl-fs"] },
  ])("are $stores for $set", ({ set, stores }) => {
    // Act, Assert
    expect(storesOf(set)).toStrictEqual(stores);
  });
});

describe("the rows a killed write left", () => {
  it("are those that weren't there before, by store, and none dalbo adds of any command", () => {
    // Arrange
    const was: HeldRows = new Map<OneStore, readonly Row[]>([
      ["sqlite", [row("was", "slikWritten")]],
    ]);
    const held: HeldRows = new Map<OneStore, readonly Row[]>([
      ["sqlite", [row("was", "slikWritten"), row("new", "slikWritten"), row("ran", "commandRan")]],
      ["evolu", [row("was", "slikWritten"), row("new", "slikWritten")]],
      ["jsonl-fs", []],
    ]);

    // Act
    const beyond = rowsBeyond(held, was);

    // Assert
    expect(beyond).toStrictEqual([
      { store: "sqlite", rows: 1 },
      { store: "evolu", rows: 2 },
      { store: "jsonl-fs", rows: 0 },
    ]);
  });
});
