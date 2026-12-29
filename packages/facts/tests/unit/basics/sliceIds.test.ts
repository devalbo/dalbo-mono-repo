import {
  depthOf,
  LETTERS,
  nextChildId,
  nextTopId,
  parentOf,
  purposeChild,
  purposeSubsliceOf,
  sliceFolderOf,
  type SliceId,
  sliceIdSchema,
} from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { purposeOf } from "#src/basics/sliceIds.ts";

type Written = z.input<typeof sliceIdSchema>;

const id = (raw: Written): SliceId => sliceIdSchema.parse(raw);
const ids = (...raw: readonly Written[]): ReadonlySet<SliceId> =>
  new Set(raw.map((each) => id(each)));

describe("slice ids", () => {
  it("reads a slice's parent and depth from its id, a letter or a number at a time", () => {
    // Arrange
    const parents = ["slice-007a1", "slice-007a", "slice-273c12", "slice-273c12a", "slice-007"];

    // Act, Assert
    expect(parents.map((raw) => parentOf(id(raw)))).toStrictEqual([
      "slice-007a",
      "slice-007",
      "slice-273c",
      "slice-273c12",
      null,
    ]);

    // Arrange
    const depths = ["slice-007", "slice-007a1", "slice-273c12a1"];

    // Act, Assert
    expect(depths.map((raw) => depthOf(id(raw)))).toStrictEqual([0, 2, 4]);
  });

  it("numbers a new top-level slice one past the highest ever, three digits at least", () => {
    // Act, Assert
    expect(nextTopId([])).toBe("slice-001");
    expect(nextTopId(ids("slice-007a", "slice-003"))).toBe("slice-008");
    expect(nextTopId(ids("slice-999"))).toBe("slice-1000");
  });
});

describe("slice ids, a new child's", () => {
  it("gives a child under a number its parent's first free letter, and none after z", () => {
    // Act, Assert
    expect(nextChildId(id("slice-007"), ids())).toBe("slice-007a");
    expect(nextChildId(id("slice-007"), ids("slice-007a", "slice-007c"))).toBe("slice-007b");
    expect(nextChildId(id("slice-273c2"), ids("slice-273c2a"))).toBe("slice-273c2b");

    // Arrange
    const full = ids(...LETTERS.map((letter) => `slice-007${letter}`));

    // Act, Assert
    expect(nextChildId(id("slice-007"), full)).toBeNull();
  });

  it("gives a child under a letter its parent's first free number, past 9", () => {
    // Act, Assert
    expect(nextChildId(id("slice-273c"), ids())).toBe("slice-273c1");
    expect(nextChildId(id("slice-273c"), ids("slice-273c1", "slice-273c3"))).toBe("slice-273c2");

    // Arrange
    const nine = ids(...Array.from({ length: 9 }, (_, index) => `slice-273c${String(index + 1)}`));

    // Act, Assert
    expect(nextChildId(id("slice-273c"), nine)).toBe("slice-273c10");
  });
});

describe("slice ids with a purpose (slice-003a2a, Design 6)", () => {
  it("takes one purpose, a step down, and the levels after it a letter first, after a dot", () => {
    // Act, Assert
    for (const raw of [
      "slice-001.implementation",
      "slice-003a1.verification",
      "slice-003a1.reconciliation.a",
      "slice-001.verification.a1b",
    ]) {
      expect(sliceIdSchema.safeParse(raw).success, raw).toBe(true);
    }
    for (const raw of [
      "slice-001.verification.implementation",
      "slice-001.planning",
      "slice-001.verification.1",
      "slice-001.verification.",
      "slice-001.verificationa",
      "slice-001.verification.a.b",
    ]) {
      expect(sliceIdSchema.safeParse(raw).success, raw).toBe(false);
    }
  });
});

describe("slice ids with a purpose, read and made (slice-003a2a, Design 6)", () => {
  it("reads its parent as the slice, then the purpose slice, never by taking off a letter", () => {
    // Act, Assert
    expect(parentOf(id("slice-003a1.implementation"))).toBe("slice-003a1");
    expect(parentOf(id("slice-001.verification"))).toBe("slice-001");
    expect(parentOf(id("slice-001.verification.a"))).toBe("slice-001.verification");
    expect(parentOf(id("slice-001.verification.a1"))).toBe("slice-001.verification.a");
  });

  it("counts the purpose as one level, not its letters", () => {
    // Act, Assert
    expect(depthOf(id("slice-003a1.verification"))).toBe(3);
    expect(depthOf(id("slice-001.verification.a"))).toBe(2);
    expect(depthOf(id("slice-003a1.implementation.a1b"))).toBe(6);
  });
});

describe("slice ids with a purpose, a child's and the purpose itself (slice-003a2a, Design 6)", () => {
  it("gives a purpose slice's first child a letter after a dot, then goes on as any slice's", () => {
    // Act, Assert
    expect(nextChildId(id("slice-003a1.implementation"), ids())).toBe(
      "slice-003a1.implementation.a",
    );
    expect(nextChildId(id("slice-003a1.implementation"), ids("slice-003a1.implementation.a"))).toBe(
      "slice-003a1.implementation.b",
    );
    expect(nextChildId(id("slice-001.verification.a"), ids())).toBe("slice-001.verification.a1");

    // Arrange
    const full = ids(...LETTERS.map((letter) => `slice-001.verification.${letter}`));

    // Act, Assert
    expect(nextChildId(id("slice-001.verification"), full)).toBeNull();
  });

  it("says the purpose an id has or is under, and the purpose child a slice may have", () => {
    // Act, Assert
    expect(purposeOf(id("slice-001"))).toBeNull();
    expect(purposeOf(id("slice-001.verification"))).toBe("verification");
    expect(purposeOf(id("slice-001.reconciliation.a1"))).toBe("reconciliation");
    expect(purposeChild(id("slice-003a1"), "verification")).toBe("slice-003a1.verification");
    expect(purposeChild(id("slice-001.verification.a"), "implementation")).toBeNull();
  });
});

describe("purposeSubsliceOf", () => {
  it("names the purpose of a purpose subslice, and none of a slice under one", () => {
    // Act, Assert
    expect(purposeSubsliceOf(id("slice-001.verification"))).toBe("verification");
    expect(purposeSubsliceOf(id("slice-001.verification.a"))).toBeNull();
    expect(purposeSubsliceOf(id("slice-001"))).toBeNull();
  });
});

describe("the folder a slice's rows are in", () => {
  it("is its own, one under another's too, but a purpose subslice's is its slice's", () => {
    // Arrange
    const slices = [
      "slice-007",
      "slice-007a1",
      "slice-007.verification",
      "slice-007a1.implementation",
      "slice-007.verification.a",
    ];

    // Act, Assert
    expect(slices.map((raw) => sliceFolderOf(id(raw)))).toStrictEqual([
      "slice-007",
      "slice-007a1",
      "slice-007",
      "slice-007a1",
      "slice-007.verification.a",
    ]);
  });
});
