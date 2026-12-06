import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { errorCodeSchema, failed, succeeded } from "../../../src/commands/result.ts";

describe("a command's result", () => {
  it("carries its data when it succeeds, and its code and words when it fails", () => {
    expect(succeeded(3)).toEqual({ success: true, data: 3 });
    expect(failed("SLICE_NOT_FOUND", shownWords("no slice slice-999"))).toEqual({
      success: false,
      error: { code: "SLICE_NOT_FOUND", message: "no slice slice-999" },
    });
  });

  it("knows only its own codes", () => {
    expect(errorCodeSchema.safeParse("AUTHOR_REQUIRED").success).toBe(true);
    expect(errorCodeSchema.safeParse("MERGE_CONFLICT").success).toBe(false);
  });
});
