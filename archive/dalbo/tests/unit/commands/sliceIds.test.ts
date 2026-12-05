import { describe, expect, it } from "vitest";
import { cycleOf } from "../../../src/commands/sliceGraph.ts";
import { depthOf, nextChildId, nextTopId, parentOf } from "../../../src/commands/sliceIds.ts";
import { sliceIdSchema } from "../../../src/facts/coordSchema.ts";

describe("slice id shapes", () => {
  it("accepts levels alternating a letter and a number, a letter first, and nothing else", () => {
    const accepted = [
      "slice-273",
      "slice-273c",
      "slice-273c2",
      "slice-273c2a",
      "slice-273c2a1",
      "slice-273c12",
      "slice-273c12b3",
    ];
    const refused = [
      "slice-273C",
      "slice-2732x-",
      "slice-",
      "slice-273-",
      "slice-27",
      "slice-273c0",
      "slice-273c02",
      "slice-273c2ab",
      "slice-007ab",
      "slice-225cca1",
    ];
    expect(accepted.filter((id) => !sliceIdSchema.safeParse(id).success)).toEqual([]);
    expect(refused.filter((id) => sliceIdSchema.safeParse(id).success)).toEqual([]);
  });
});

describe("slice ids", () => {
  it("reads a slice's parent and depth from its id, a letter or a number at a time", () => {
    expect(parentOf("slice-007a1")).toBe("slice-007a");
    expect(parentOf("slice-007a")).toBe("slice-007");
    expect(parentOf("slice-273c12")).toBe("slice-273c");
    expect(parentOf("slice-273c12a")).toBe("slice-273c12");
    expect(parentOf("slice-007ab")).toBeNull();
    expect(parentOf("slice-007")).toBeNull();
    expect(parentOf("s7a")).toBeNull();
    expect([depthOf("slice-007"), depthOf("slice-007a1"), depthOf("x")]).toEqual([0, 2, 0]);
    expect(depthOf("slice-273c12a1")).toBe(4);
  });

  it("numbers a new top-level slice one past the highest ever, three digits at least", () => {
    expect(nextTopId([])).toBe("slice-001");
    expect(nextTopId(["slice-007a", "slice-003"])).toBe("slice-008");
    expect(nextTopId(["slice-999"])).toBe("slice-1000");
    expect(nextTopId(["not-a-slice"])).toBe("slice-001");
  });

  it("gives a child under a number its parent's first free letter, and none after z", () => {
    expect(nextChildId("slice-007", new Set())).toBe("slice-007a");
    expect(nextChildId("slice-007", new Set(["slice-007a", "slice-007c"]))).toBe("slice-007b");
    expect(nextChildId("slice-273c2", new Set(["slice-273c2a"]))).toBe("slice-273c2b");
    const letters = Array.from({ length: 26 }, (_, index) => String.fromCodePoint(97 + index));
    const full = new Set(letters.map((letter) => `slice-007${letter}`));
    expect(nextChildId("slice-007", full)).toBeNull();
  });

  it("gives a child under a letter its parent's first free number, past 9", () => {
    expect(nextChildId("slice-273c", new Set())).toBe("slice-273c1");
    expect(nextChildId("slice-273c", new Set(["slice-273c1", "slice-273c3"]))).toBe("slice-273c2");
    const nine = new Set(Array.from({ length: 9 }, (_, index) => `slice-273c${index + 1}`));
    expect(nextChildId("slice-273c", nine)).toBe("slice-273c10");
  });
});

describe("cycleOf", () => {
  const slices = ["slice-001", "slice-001a", "slice-002", "slice-003"];

  it("finds the loop a wait would close, through waits and through a parent's children", () => {
    const waits = new Map([
      ["slice-002", ["slice-003"]],
      ["slice-003", ["slice-001"]],
    ]);
    expect(cycleOf(waits, slices, "slice-001", "slice-002")).toEqual([
      "slice-001",
      "slice-002",
      "slice-003",
      "slice-001",
    ]);
    expect(cycleOf(new Map(), slices, "slice-001a", "slice-001")).toEqual([
      "slice-001a",
      "slice-001",
      "slice-001a",
    ]);
    expect(cycleOf(new Map(), slices, "slice-002", "slice-002")).toEqual([
      "slice-002",
      "slice-002",
    ]);
  });

  it("finds none when the wait leads nowhere back", () => {
    const waits = new Map([["slice-003", ["slice-002"]]]);
    expect(cycleOf(waits, slices, "slice-002", "slice-001")).toBeNull();
    expect(cycleOf(waits, slices, "slice-001", "slice-001a")).toBeNull();
    const looped = new Map([
      ["slice-002", ["slice-003"]],
      ["slice-003", ["slice-002"]],
    ]);
    expect(cycleOf(looped, slices, "slice-001", "slice-002")).toBeNull();
  });
});
