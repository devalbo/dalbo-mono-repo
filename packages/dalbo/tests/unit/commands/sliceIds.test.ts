import { describe, expect, it } from "vitest";
import {
  depthOf,
  LETTERS,
  nextChildId,
  nextTopId,
  parentOf,
} from "../../../src/commands/sliceIds.ts";
import { type SliceId, sliceIdSchema } from "../../../src/facts/sliceSchema.ts";

const id = (raw: string): SliceId => sliceIdSchema.parse(raw);
const ids = (...raw: readonly string[]): ReadonlySet<SliceId> =>
  new Set(raw.map((each) => id(each)));

describe("slice ids", () => {
  it("reads a slice's parent and depth from its id, a letter or a number at a time", () => {
    expect(parentOf(id("slice-007a1"))).toBe("slice-007a");
    expect(parentOf(id("slice-007a"))).toBe("slice-007");
    expect(parentOf(id("slice-273c12"))).toBe("slice-273c");
    expect(parentOf(id("slice-273c12a"))).toBe("slice-273c12");
    expect(parentOf(id("slice-007"))).toBeNull();
    expect([depthOf(id("slice-007")), depthOf(id("slice-007a1"))]).toEqual([0, 2]);
    expect(depthOf(id("slice-273c12a1"))).toBe(4);
  });

  it("numbers a new top-level slice one past the highest ever, three digits at least", () => {
    expect(nextTopId([])).toBe("slice-001");
    expect(nextTopId(ids("slice-007a", "slice-003"))).toBe("slice-008");
    expect(nextTopId(ids("slice-999"))).toBe("slice-1000");
  });

  it("gives a child under a number its parent's first free letter, and none after z", () => {
    expect(nextChildId(id("slice-007"), ids())).toBe("slice-007a");
    expect(nextChildId(id("slice-007"), ids("slice-007a", "slice-007c"))).toBe("slice-007b");
    expect(nextChildId(id("slice-273c2"), ids("slice-273c2a"))).toBe("slice-273c2b");
    const full = ids(...LETTERS.map((letter) => `slice-007${letter}`));
    expect(nextChildId(id("slice-007"), full)).toBeNull();
  });

  it("gives a child under a letter its parent's first free number, past 9", () => {
    expect(nextChildId(id("slice-273c"), ids())).toBe("slice-273c1");
    expect(nextChildId(id("slice-273c"), ids("slice-273c1", "slice-273c3"))).toBe("slice-273c2");
    const nine = ids(...Array.from({ length: 9 }, (_, index) => `slice-273c${String(index + 1)}`));
    expect(nextChildId(id("slice-273c"), nine)).toBe("slice-273c10");
  });
});
