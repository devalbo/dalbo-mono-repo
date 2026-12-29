import { describe, expect, it } from "vitest";
import { z } from "zod";
import { ABOVE_ROWS } from "dalbo-brands";

/** What every approved list has above its rows, as a check reads it of its own (src/checks/approvedList.ts; slice-047d). */

const aboveSchema = z.strictObject(ABOVE_ROWS);
const GIVEN = { approver: "devalbo", at: "2026-12-24T12:00:00.000Z", asked: "this", words: "yes" };

describe("what's above a list's rows", () => {
  it.each([
    ["one approval, with a note", { note: "noons", approvedBy: [GIVEN] }],
    ["none over the whole", { approvedBy: [] }],
  ])("is taken with %s", (_what, above) => {
    // Act
    const read = aboveSchema.safeParse(above);

    // Assert
    expect(read.data).toStrictEqual(above);
  });

  it.each([
    ["no approvals at all", {}],
    ["a sentence, as they were", { approvedBy: "devalbo: yes" }],
    ["an approval that says nothing", { approvedBy: [{}] }],
    ["a part that's blank", { approvedBy: [{ ...GIVEN, words: "" }] }],
  ])("is refused with %s", (_what, above) => {
    // Act
    const read = aboveSchema.safeParse(above);

    // Assert
    expect(read.success).toBe(false);
  });
});
