import { describe, expect, it } from "vitest";
import { timestampSchema } from "../../../../src/facts/kinds/brands.ts";
import { placeTime, whenIn } from "../../../../scripts/migrate-boxes/read/placing.ts";
import { headerTime, yearOf } from "../../../../scripts/migrate-boxes/read/year.ts";

/**
 * An inbox line's time placed, by its rules (slice-012f, part 4; Design 1): whole, `window`,
 * `window-after-line-before`, `day`, `day-after-line-before` and `about`, each over the real line that showed it. And
 * the year of a header (answer 12).
 */

const time = (at: string) => timestampSchema.parse(at);
const placed = (line: string, before: string | null = null) => {
  const when = whenIn(line);
  if (when === null) throw new Error("no time");
  return placeTime(when, before === null ? null : time(before));
};

describe("a time read whole, or said about", () => {
  it("by-cl-vk7/inbox.md: read whole, no rule", () => {
    expect(placed("cl-albo1 msg 656 read 2026-12-21 21:55: answer 57")).toEqual({
      at: "2026-12-21T21:55:00.000Z",
      rule: null,
      words: "2026-12-21 21:55",
    });
  });

  it("by-cl-vk7/inbox.md:99: about 03:58, the time said", () => {
    expect(placed("cl-albo1 msg 214 read 2026-12-14 about 03:58 answers my 64")).toMatchObject({
      at: "2026-12-14T03:58:00.000Z",
      rule: "about",
    });
  });
});

describe("a time placed by a window or a day", () => {
  it("by-cl-albo1/inbox.md:324: 13:5x, the window's first minute", () => {
    expect(placed("cl-rv1 msg 204 read 2026-12-20 13:5x slice-024's verification")).toMatchObject({
      at: "2026-12-20T13:50:00.000Z",
      rule: "window",
    });
  });

  it("by-cl-albo1/inbox.md:329: 15:1x after a line at 15:14, that line's time", () => {
    const line = "cl-rv1 msg 206 read 2026-12-20 15:1x slice-024 signed off";
    expect(placed(line, "2026-12-20T15:14:00.000Z")).toMatchObject({
      at: "2026-12-20T15:14:00.000Z",
      rule: "window-after-line-before",
    });
    expect(placed(line, "2026-12-20T15:10:00.000Z")).toMatchObject({ rule: "window" });
    expect(placed(line, "2026-12-20T15:20:00.000Z")).toMatchObject({ rule: "window" });
  });

  it("by-cl-albo1/inbox.md:374: a date alone, its first minute, or the line before's that day", () => {
    const line = "cl-rp1 msg 139 read 2026-12-20 the data page's two words";
    expect(placed(line)).toMatchObject({ at: "2026-12-20T00:00:00.000Z", rule: "day" });
    expect(placed(line, "2026-12-20T09:30:00.000Z")).toMatchObject({
      at: "2026-12-20T09:30:00.000Z",
      rule: "day-after-line-before",
    });
    expect(placed(line, "2026-12-19T23:30:00.000Z")).toMatchObject({ rule: "day" });
  });
});

describe("a time no rule places", () => {
  it("is null for a date or a time there isn't", () => {
    for (const line of [
      "cl-vk7 msg 1 read 2026-13-40 badly",
      "cl-vk7 msg 1 read 2026-12-20 about 29:99",
      "cl-vk7 msg 1 read 2026-12-20 29:9x",
      "cl-vk7 msg 1 read 2026-12-20 29:99",
    ]) {
      expect(placed(line)).toBeNull();
    }
  });

  it.each(["06:xx", "06:x5"])(
    "is null for %s, a clock whose tens aren't written: there's no hour window (answer 65, 7)",
    (clock) => {
      const line = `cl-rv1 msg 1 read 2026-12-13 ${clock} answered by cl-vk7 msg 1`;
      expect(whenIn(line)?.clock).toBe(clock);
      expect(placed(line)).toBeNull();
    },
  );

  it("finds no time in a line with no date", () => {
    expect(whenIn("cl-vk7 msg 3 read before the boxes had dates")).toBeNull();
  });
});

describe("the year of a header (answer 12)", () => {
  it("is the reading line's, else the box's earliest, else none", () => {
    const read = time("2026-01-02T00:00:00.000Z");
    const earliest = time("2025-12-12T00:00:00.000Z");
    expect([yearOf(read, earliest), yearOf(null, earliest), yearOf(null, null)]).toEqual([
      2026,
      2025,
      null,
    ]);
  });

  it("puts a header's time in it, a day there isn't null", () => {
    expect(headerTime("Dec 21 17:33:30", 2026)).toBe("2026-12-21T17:33:30.000Z");
    expect(headerTime("Feb 29 10:00:00", 2025)).toBeNull();
    expect(headerTime("Feb 29 10:00:00", 2028)).toBe("2028-02-29T10:00:00.000Z");
  });
});
