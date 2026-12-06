import { describe, expect, it } from "vitest";
import { newestFirst, ofRepo } from "../../../src/commands/factRows.ts";
import { factIdSchema } from "../../../src/facts/schema.ts";
import { atSchema, repoSchema } from "../../../src/facts/sliceSchema.ts";

const row = (at: string, id: string) => ({
  at: atSchema.parse(at),
  id: factIdSchema.parse(id.padEnd(22, "x")),
});

describe("newestFirst", () => {
  it("orders by time, then by id for facts of the same millisecond", () => {
    const older = row("2026-12-05T23:00:00.000Z", "z");
    const same = [row("2026-12-05T23:00:01.000Z", "a"), row("2026-12-05T23:00:01.000Z", "b")];
    expect([older, ...same].toSorted(newestFirst).map((each) => each.id[0])).toEqual([
      "b",
      "a",
      "z",
    ]);
  });
});

describe("ofRepo", () => {
  it("keeps one repo's facts", () => {
    const a = repoSchema.parse("a");
    const rows = [{ repo: a }, { repo: repoSchema.parse("b") }];
    expect(ofRepo(rows, a)).toEqual([{ repo: a }]);
  });
});
