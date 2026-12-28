import { describe, expect, it } from "vitest";
import { askedOf, became } from "#tests/helpers/cases.ts";
import { laidOut, type Source } from "#tests/helpers/onFiles.ts";

/** slice-064a, Design 7: `toEqual` is made strict, on what `expect` gives and nothing else. */

const ASKED = askedOf("strict-equal");

describe("toEqual", () => {
  it.each<[before: Source, after: Source]>([
    ["expect([1]).toEqual([1]);", "expect([1]).toStrictEqual([1]);"],
    [
      "await expect(Promise.resolve([1])).resolves.toEqual([1]);",
      "await expect(Promise.resolve([1])).resolves.toStrictEqual([1]);",
    ],
    [
      "await expect.poll(() => [1]).toEqual([1]);",
      "await expect.poll(() => [1]).toStrictEqual([1]);",
    ],
    ["expect([1])\n  .toEqual([1]);", "expect([1]).toStrictEqual([1]);"],
  ])("is made strict: %s", async (before, after) => {
    // Act
    const found = await became(ASKED, before);

    // Assert
    expect(found).toStrictEqual({ source: laidOut(after), left: [], changed: [1] });
  });

  it.each<Source>([
    "expect([1]).not.toEqual([2]);",
    "await expect(Promise.resolve([1])).resolves.not.toEqual([2]);",
  ])("is left after .not, where strict is easier to pass: %s", async (body) => {
    // Act
    const found = await became(ASKED, body);

    // Assert
    expect(found).toStrictEqual({ source: laidOut(body), left: [{ why: "negated" }], changed: [] });
  });

  it("is as it was, and isn't told of, on what expect didn't give", async () => {
    // Arrange
    const body = "const mine = { toEqual: (n: number) => n }; mine.toEqual(1); expect(1).toBe(1);";

    // Act
    const found = await became(ASKED, body);

    // Assert
    expect(found).toStrictEqual({ source: laidOut(body), left: [], changed: [] });
  });
});
