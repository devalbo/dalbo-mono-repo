import { describe, expect, it } from "vitest";
import { utcOf } from "../../../src/utils/utc.ts";

describe("utcOf", () => {
  it("reads a time without a zone as UTC, as moon writes them", () => {
    expect(utcOf("2026-12-03T21:18:10.001099")).toBe("2026-12-03T21:18:10.001Z");
  });

  it("keeps a time's own zone", () => {
    expect(utcOf("2026-12-03T21:18:10Z")).toBe("2026-12-03T21:18:10.000Z");
    expect(utcOf("2026-12-03T16:18:10-05:00")).toBe("2026-12-03T21:18:10.000Z");
  });

  it("gives nothing for no time, or one it can't read", () => {
    expect([null, undefined].map((none) => utcOf(none))).toEqual([undefined, undefined]);
    expect(utcOf("soon")).toBeUndefined();
  });
});
